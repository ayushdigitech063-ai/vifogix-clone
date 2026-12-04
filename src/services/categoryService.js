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

// router.get('/categories', validate(adminListCategoriesQuerySchema), adminListCategories)
export const adminListCategories = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/categories", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch categories.");
  }
};

// router.post('/categories', validate(adminCreateCategorySchema), adminCreateCategory)
export const adminCreateCategory = async (payload) => {
  try {
    const { data } = await api.post("/v1/admin/categories", payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to create category.");
  }
};

// router.patch('/categories/:categoryId', validate(adminUpdateCategorySchema), adminUpdateCategory)
export const adminUpdateCategory = async (categoryId, payload) => {
  try {
    const { data } = await api.patch(`/v1/admin/categories/${categoryId}`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update category.");
  }
};

// router.post('/categories/:categoryId/subcategories', validate(adminAddSubCategoriesSchema), adminAddSubCategories)
export const adminAddSubCategories = async (categoryId, payload) => {
  try {
    const { data } = await api.post(`/v1/admin/categories/${categoryId}/subcategories`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to add subcategories.");
  }
};

// router.patch('/categories/:categoryId/review', validate(adminReviewCategorySchema), adminReviewCategory)
export const adminReviewCategory = async (categoryId, payload) => {
  try {
    const { data } = await api.patch(`/v1/admin/categories/${categoryId}/review`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to review category.");
  }
};

// router.patch('/categories/:categoryId/subcategories/:subCategoryId/review', validate(adminReviewSubCategorySchema), adminReviewSubCategory)
export const adminReviewSubCategory = async (categoryId, subCategoryId, payload) => {
  try {
    const { data } = await api.patch(
      `/v1/admin/categories/${categoryId}/subcategories/${subCategoryId}/review`,
      payload
    );
    return data;
  } catch (error) {
    throw toError(error, "Failed to review subcategory.");
  }
};
