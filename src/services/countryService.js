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

// router.get('/countries', validate(adminListCountriesQuerySchema), listCountries)
export const listCountries = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/countries", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch countries.");
  }
};

// router.post('/countries', validate(adminCreateCountrySchema), createCountry)
export const createCountry = async (payload) => {
  try {
    const { data } = await api.post("/v1/admin/countries", payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to create country.");
  }
};

// router.patch('/countries/:countryId', validate(adminUpdateCountrySchema), updateCountry)
export const updateCountry = async (countryId, payload) => {
  try {
    const { data } = await api.patch(`/v1/admin/countries/${countryId}`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update country.");
  }
};
