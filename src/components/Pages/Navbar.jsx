import { useEffect, useState } from "react";
import { Badge } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { FaSearch, FaShoppingCart } from "react-icons/fa";
import { FiMenu, FiX } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { fetchCart } from "../../store/actions";
import { searchProductsApi } from "../../api/inventoryApi";
import UserMenu from "../UserMenu";

const Navbar = () => {
    const path = useLocation().pathname;
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { products } = useSelector((state) => state.cart);

    const [searchTerm, setSearchTerm] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (user && user.id) {
            dispatch(fetchCart());
        }
    }, [dispatch, user]);

    useEffect(() => {
        const normalized = searchTerm.trim();

        if (!normalized) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        let isMounted = true;
        const timeoutId = setTimeout(async () => {
            try {
                setIsSearching(true);
                const queryString = [
                    `key=${encodeURIComponent(normalized)}`,
                    "pageNumber=0",
                    "pageSize=5",
                    "sortBy=productId",
                    "sortOrder=asc",
                ].join("&");

                const data = await searchProductsApi(queryString);
                if (isMounted) {
                    setSuggestions(Array.isArray(data?.content) ? data.content : []);
                    setShowSuggestions(true);
                }
            } catch (error) {
                console.error("Loi khi tim kiem san pham:", error);
                if (isMounted) {
                    setSuggestions([]);
                    setShowSuggestions(false);
                }
            } finally {
                if (isMounted) {
                    setIsSearching(false);
                }
            }
        }, 300);

        return () => {
            isMounted = false;
            clearTimeout(timeoutId);
        };
    }, [searchTerm]);

    const handleSearchSubmit = (event) => {
        event?.preventDefault?.();

        const normalized = searchTerm.trim();
        if (!normalized) {
            return;
        }

        setShowSuggestions(false);
        navigate(`/products?key=${encodeURIComponent(normalized)}&page=1`);
    };

    const handleSuggestionClick = (productId) => {
        setSearchTerm("");
        setSuggestions([]);
        setShowSuggestions(false);
        setMobileMenuOpen(false);
        navigate(`/products/${productId}`);
    };

    const closeMobileMenu = () => setMobileMenuOpen(false);

    return (
        <div className="sticky top-0 z-50 bg-[#d9a05b] text-white">
            <div className="mx-auto w-full px-4 sm:px-8 lg:px-14">
                <div className="flex h-[64px] items-center justify-between gap-3 lg:h-[70px]">
                    <Link to="/" onClick={closeMobileMenu} className="flex shrink-0 items-center text-xl sm:text-2xl">
                        <img src="/logo.png" alt="Logo" className="mr-2 h-8 w-8 object-contain" />
                        <span className="font-bold">Clothiq</span>
                    </Link>

                    <div className="relative hidden w-full max-w-xl lg:block">
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                onFocus={() => {
                                    if (suggestions.length > 0) {
                                        setShowSuggestions(true);
                                    }
                                }}
                                onBlur={() => {
                                    setTimeout(() => setShowSuggestions(false), 150);
                                }}
                                placeholder="Tìm sản phẩm..."
                                className="h-10 w-full rounded-full border border-white/30 bg-white/90 px-4 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500"
                            />
                            <button
                                type="submit"
                                className="absolute right-1 top-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white transition hover:bg-emerald-700"
                                aria-label="Tìm kiếm"
                            >
                                <FaSearch size={14} />
                            </button>
                        </form>

                        {showSuggestions && (isSearching || suggestions.length > 0) && (
                            <div className="absolute left-0 top-[46px] z-50 w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xl">
                                {isSearching ? (
                                    <div className="px-4 py-3 text-sm text-slate-500">Đang tìm kiếm...</div>
                                ) : (
                                    suggestions.map((product) => (
                                        <button
                                            key={product.productId}
                                            type="button"
                                            onMouseDown={() => handleSuggestionClick(product.productId)}
                                            className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-slate-50"
                                        >
                                            <img
                                                src={product.image}
                                                alt={product.productName}
                                                className="h-10 w-10 rounded-md bg-slate-100 object-cover"
                                            />
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-medium text-slate-800">
                                                    {product.productName}
                                                </div>
                                                <div className="truncate text-xs text-slate-500">
                                                    {product.productCode}
                                                </div>
                                            </div>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    <ul className="hidden items-center gap-6 lg:flex">
                        <li>
                            <Link
                                className={`${path === "/" ? "text-[#8c4a0f] font-bold" : "text-white font-bold"}`}
                                to="/"
                            >
                                Home
                            </Link>
                        </li>
                        <li>
                            <Link
                                className={`${path === "/products" ? "text-[#8c4a0f] font-bold" : "text-white font-bold"}`}
                                to="/products"
                            >
                                Product
                            </Link>
                        </li>
                        <li>
                            <Link
                                className={`${path === "/about" ? "text-[#8c4a0f] font-bold" : "text-white font-bold"}`}
                                to="/about"
                            >
                                About
                            </Link>
                        </li>
                        <li>
                            <Link
                                className={`${path === "/cart" ? "text-[#8c4a0f] font-bold" : "text-white font-bold"}`}
                                to="/cart"
                            >
                                <Badge
                                    variant="dot"
                                    color="error"
                                    invisible={products.length === 0}
                                    overlap="circular"
                                    anchorOrigin={{
                                        vertical: "top",
                                        horizontal: "right",
                                    }}
                                >
                                    <FaShoppingCart size={25} />
                                </Badge>
                            </Link>
                        </li>
                        {user && user.id ? (
                            <li className="px-4 font-semibold text-gray-700">
                                <UserMenu />
                            </li>
                        ) : (
                            <li>
                                <Link
                                    to="/login"
                                    className="flex items-center space-x-2 rounded-md bg-gradient-to-r from-indigo-700 to-red-500 px-4 py-1.5 font-bold text-white shadow-lg transition duration-300 ease-in-out hover:from-indigo-500 hover:to-red-400"
                                >
                                    Login
                                </Link>
                            </li>
                        )}
                    </ul>

                    <div className="flex items-center gap-3 lg:hidden">
                        <Link to="/cart" aria-label="Giỏ hàng" className="p-2">
                            <Badge variant="dot" color="error" invisible={products.length === 0}>
                                <FaShoppingCart size={21} />
                            </Badge>
                        </Link>
                        <button
                            type="button"
                            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
                            aria-expanded={mobileMenuOpen}
                            onClick={() => setMobileMenuOpen((open) => !open)}
                            className="rounded-md p-2 transition hover:bg-black/10"
                        >
                            {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                        </button>
                    </div>
                </div>

                {mobileMenuOpen && (
                    <div className="border-t border-white/20 pb-4 pt-3 lg:hidden">
                        <div className="relative mb-3">
                            <form onSubmit={handleSearchSubmit} className="relative">
                                <input
                                    type="search"
                                    value={searchTerm}
                                    onChange={(event) => setSearchTerm(event.target.value)}
                                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                                    onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                                    placeholder="Tìm sản phẩm..."
                                    className="h-10 w-full rounded-full border border-white/30 bg-white/95 px-4 pr-11 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-emerald-500"
                                />
                                <button type="submit" aria-label="Tìm kiếm" className="absolute right-1 top-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-700">
                                    <FaSearch size={14} />
                                </button>
                            </form>
                            {showSuggestions && (isSearching || suggestions.length > 0) && (
                                <div className="absolute left-0 right-0 top-[46px] z-[60] max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xl">
                                    {isSearching ? (
                                        <div className="px-4 py-3 text-sm text-slate-500">Đang tìm kiếm...</div>
                                    ) : suggestions.map((product) => (
                                        <button key={product.productId} type="button" onMouseDown={() => handleSuggestionClick(product.productId)} className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-slate-50">
                                            <img src={product.image} alt={product.productName} className="h-10 w-10 rounded-md bg-slate-100 object-cover" />
                                            <span className="min-w-0">
                                                <span className="block truncate text-sm font-medium">{product.productName}</span>
                                                <span className="block truncate text-xs text-slate-500">{product.productCode}</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <nav aria-label="Điều hướng chính" className="grid grid-cols-2 gap-1">
                            {[["Home", "/"], ["Product", "/products"], ["About", "/about"], ["Cart", "/cart"]].map(([label, to]) => (
                                <Link key={to} to={to} onClick={closeMobileMenu} className={`rounded-md px-3 py-2.5 font-semibold transition hover:bg-black/10 ${path === to ? "text-[#713b0c]" : "text-white"}`}>
                                    {label}
                                </Link>
                            ))}
                            {user && user.id ? (
                                <div className="col-span-2 mt-1 border-t border-white/20 px-3 pt-3 text-gray-800"><UserMenu /></div>
                            ) : (
                                <Link to="/login" onClick={closeMobileMenu} className="col-span-2 mt-1 rounded-md bg-gradient-to-r from-indigo-700 to-red-500 px-3 py-2.5 text-center font-bold text-white shadow transition hover:from-indigo-500 hover:to-red-400">Login</Link>
                            )}
                        </nav>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Navbar;
