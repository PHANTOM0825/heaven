// Check what react-router-dom v7 actually exports
import { BrowserRouter, Routes, Route, NavLink, useLocation, useNavigate, Outlet } from 'react-router-dom';

console.log('BrowserRouter:', typeof BrowserRouter);
console.log('Routes:', typeof Routes);
console.log('Route:', typeof Route);
console.log('NavLink:', typeof NavLink);
console.log('useLocation:', typeof useLocation);
console.log('useNavigate:', typeof useNavigate);
console.log('Outlet:', typeof Outlet);
