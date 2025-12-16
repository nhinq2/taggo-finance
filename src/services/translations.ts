import translationsJson from "../utils/translations.json";
type Translations = {
    [key: string]: {
        [key: string]: string;
    };
};

const translations: Translations = translationsJson;

export default translations;