import { useDispatch, useSelector } from "react-redux";
import { FaCheckCircle, FaGlobe } from "react-icons/fa";
import { setLanguage, closeLanguagePopup } from "../redux/slices/languageSlice";
import Modal from "./ui/Modal";

/** First-visit language picker */
const LanguageSelectionPopup = () => {
  const dispatch = useDispatch();
  const { showLanguagePopup, supportedLanguages, currentLanguage } = useSelector((state) => state.language);

  return (
    <Modal
      open={showLanguagePopup}
      onClose={() => dispatch(closeLanguagePopup())}
      title="Choose your language"
      description="भाषा चुनें · ভাষা বেছে নিন · மொழியைத் தேர்ந்தெடுக்கவும்"
      size="lg"
    >
      <div className="mb-2 flex justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-2xl text-green-600 animate-pop dark:bg-green-900/40 dark:text-green-300">
          <FaGlobe />
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 pb-2 sm:grid-cols-3">
        {supportedLanguages.map((language, index) => {
          const active = currentLanguage === language.code;
          const [native, english] = [
            language.nativeName.replace(/\s*\(.*\)$/, ""),
            language.name,
          ];
          return (
            <button
              key={language.code}
              onClick={() => dispatch(setLanguage(language.code))}
              lang={language.code}
              style={{ animationDelay: `${index * 25}ms` }}
              className={`relative flex min-h-[64px] flex-col items-start justify-center rounded-xl border-2 px-3 py-2 text-left transition-all duration-200 animate-fade-up active:scale-[0.97] ${
                active
                  ? "border-green-500 bg-green-50 dark:bg-green-900/30"
                  : "border-gray-200 hover:border-green-300 hover:bg-green-50/50 dark:border-gray-700 dark:hover:border-green-700 dark:hover:bg-gray-800"
              }`}
            >
              <span className="text-base font-semibold text-gray-900 dark:text-white">{native}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{english}</span>
              {active && <FaCheckCircle className="absolute right-2 top-2 text-green-500" />}
            </button>
          );
        })}
      </div>
    </Modal>
  );
};

export default LanguageSelectionPopup;
