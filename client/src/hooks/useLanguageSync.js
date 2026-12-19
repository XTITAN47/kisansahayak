import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setLanguage } from '../redux/slices/languageSlice';
import { setUserPreferredLanguage } from '../redux/slices/authSlice';
import axiosInstance from '../utils/axiosConfig';

/**
 * Hook to sync user's preferred language with i18n and save to backend
 */
export const useLanguageSync = () => {
    const { user } = useSelector((state) => state.auth);
    const { currentLanguage } = useSelector((state) => state.language);
    const { i18n } = useTranslation();
    const dispatch = useDispatch();

    // Remember the last language we saw, so we only save to the backend when
    // the language is actually changed (not when a user logs in / reloads,
    // which would overwrite their saved preference with the device language).
    const previousLanguage = useRef(currentLanguage);

    // Apply the user's saved language when they log in or their profile loads
    useEffect(() => {
        const preferred = user?.preferredLanguage;
        if (preferred && preferred !== currentLanguage) {
            dispatch(setLanguage(preferred));
            i18n.changeLanguage(preferred);
        }
        // Only react to the saved preference changing, not to local switches
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.preferredLanguage, dispatch, i18n]);

    // Save to the backend when a logged-in user switches language
    useEffect(() => {
        const languageChanged = previousLanguage.current !== currentLanguage;
        previousLanguage.current = currentLanguage;

        if (
            !languageChanged ||
            !user ||
            !currentLanguage ||
            currentLanguage === user.preferredLanguage
        ) {
            return;
        }

        axiosInstance
            .put('/api/users/language', { language: currentLanguage })
            .then(() => dispatch(setUserPreferredLanguage(currentLanguage)))
            .catch((error) => {
                console.error('Failed to update preferred language:', error);
            });
    }, [currentLanguage, user, dispatch]);

    return {
        currentLanguage,
        userPreferredLanguage: user?.preferredLanguage
    };
};

export default useLanguageSync;
