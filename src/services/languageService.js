import api from "./api";

const toError = (error, fallbackMessage) => {
  const message =
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    fallbackMessage;
  const err = new Error(message);
  err.status = error.response?.status;
  err.data = error.response?.data;
  return err;
};

// router.get('/languages', validate(adminListLanguagesQuerySchema), listLanguages)
export const listLanguages = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/languages", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch languages.");
  }
};

// router.post('/languages', validate(adminCreateLanguageSchema), createLanguage)
export const createLanguage = async (payload) => {
  try {
    const { data } = await api.post("/v1/admin/languages", payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to create language.");
  }
};

// router.patch('/languages/:languageId', validate(adminUpdateLanguageSchema), updateLanguage)
export const updateLanguage = async (languageId, payload) => {
  try {
    const { data } = await api.patch(`/v1/admin/languages/${languageId}`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update language.");
  }
};
