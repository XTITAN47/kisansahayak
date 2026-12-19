import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Jump to the top on page change (instant, so it doesn't fight the page fade-in)
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
