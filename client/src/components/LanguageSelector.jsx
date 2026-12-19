import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLanguage } from "../redux/slices/languageSlice";
import { FaGlobe, FaChevronDown, FaCheck } from "react-icons/fa";

// Native name without the "(English name)" suffix, e.g. "हिंदी"
const shortName = (lang) => lang?.nativeName?.replace(/\s*\(.*\)$/, "") || "English";

const LanguageSelector = ({ isMobile = false, onLanguageSelect }) => {
  const dispatch = useDispatch();
  const { currentLanguage, supportedLanguages } = useSelector((state) => state.language);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const currentLang = supportedLanguages.find((lang) => lang.code === currentLanguage);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const choose = (code) => {
    dispatch(setLanguage(code));
    setIsOpen(false);
    onLanguageSelect?.();
  };

  // Phone menu: all languages as tappable chips
  if (isMobile) {
    return (
      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          <FaGlobe /> Language
        </p>
        <div className="grid grid-cols-2 gap-2 xs:grid-cols-3">
          {supportedLanguages.map((language) => (
            <button
              key={language.code}
              onClick={() => choose(language.code)}
              className={`chip justify-center ${currentLanguage === language.code ? "chip-active" : ""}`}
              lang={language.code}
            >
              {shortName(language)}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen((open) => !open)}
        className="btn-ghost inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Change language"
      >
        <FaGlobe className="text-base text-green-600 dark:text-green-400" />
        <span className="hidden xl:inline">{shortName(currentLang)}</span>
        <span className="uppercase xl:hidden">{currentLanguage}</span>
        <FaChevronDown className={`text-xs transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute right-0 z-50 mt-2 max-h-80 w-56 origin-top-right overflow-y-auto rounded-2xl border border-gray-100 bg-white p-1.5 shadow-xl animate-scale-in scrollbar-thin dark:border-gray-800 dark:bg-gray-900"
        >
          {supportedLanguages.map((language) => {
            const active = currentLanguage === language.code;
            return (
              <button
                key={language.code}
                role="option"
                aria-selected={active}
                onClick={() => choose(language.code)}
                lang={language.code}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? "bg-green-50 font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-300"
                    : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                <span>
                  {shortName(language)}
                  <span className="ml-2 text-xs text-gray-400">{language.name}</span>
                </span>
                {active && <FaCheck className="text-xs" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
