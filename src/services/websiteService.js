// src/services/websiteService.js
import api from "./api";

// Turn axios errors into readable Error objects
const toError = (error, fallback = "Something went wrong.") => {
  if (error.response?.data?.message) {
    return new Error(error.response.data.message);
  }
  if (error.request) {
    return new Error("Cannot reach the server. Please check your network connection.");
  }
  return new Error(fallback);
};

/**
 * Fetch Public Marketplace Website Listings
 * Maps to backend: router.get('/marketplace', validate(listWebsitesQuerySchema), getMarketplaceListings) -> /v1/seller/marketplace
 *
 * @param {Object} params - { page, limit, category, subCategory, country, search }
 * @returns {Promise<Object>} { websites, pagination: { total, page, limit, totalPages } }
 */
export const getMarketplaceWebsites = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/public/marketplace", { params });
    return data; // { success, statusCode, message, data: { websites, pagination } }
  } catch (error) {
    throw toError(error, "Failed to fetch marketplace websites.");
  }
};

/**
 * Fetch Public Single Website Details by websiteId
 * Maps to backend: router.use('/public', publicRoutes), router.get('/marketplace/:websiteId', validate(websiteIdParamSchema), getPublicWebsiteDetails)
 * Full URL: /v1/public/marketplace/:websiteId
 *
 * @param {string} websiteId
 * @returns {Promise<Object>} { success, statusCode, message, data: website }
 */
export const getPublicWebsiteDetails = async (websiteSlug) => {
  try {
    const { data } = await api.get(`/v1/public/marketplace/${websiteSlug}`);
    return data;
  } catch (error) {
    if (error.response?.status === 404) {
      try {
        const fallback = await api.get(`/v1/marketplace/${websiteSlug}`);
        return fallback.data;
      } catch (err2) {
        throw toError(err2, "Failed to fetch website details.");
      }
    }
    throw toError(error, "Failed to fetch website details.");
  }
};

/**
 * Fetch Public Portfolio (In-House) Websites
 * Maps to backend: router.get('/portfolio', getPublicPortfolioList) -> /v1/public/portfolio
 *
 * @param {Object} params
 * @returns {Promise<Object>}
 */
export const getPublicPortfolioList = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/public/portfolio", { params });
    return data;
  } catch (error) {
    if (error.response?.status === 404) {
      try {
        const fallback = await api.get("/v1/portfolio", { params });
        return fallback.data;
      } catch (err2) {
        throw toError(err2, "Failed to fetch portfolio websites.");
      }
    }
    throw toError(error, "Failed to fetch portfolio websites.");
  }
};

/**
 * Fetch Public Portfolio (In-House) Website Details
 * Maps to backend: router.get('/portfolio/:slug', validate(portfolioSlugParamSchema), getPublicPortfolioDetails) -> /v1/public/portfolio/:slug
 *
 * @param {string} slug
 * @returns {Promise<Object>}
 */
export const getPublicPortfolioDetails = async (slug) => {
  try {
    const { data } = await api.get(`/v1/public/portfolio/${slug}`);
    return data;
  } catch (error) {
    if (error.response?.status === 404) {
      try {
        const fallback = await api.get(`/v1/portfolio/${slug}`);
        return fallback.data;
      } catch (err2) {
        throw toError(err2, "Failed to fetch portfolio website details.");
      }
    }
    throw toError(error, "Failed to fetch portfolio website details.");
  }
};

/**
 * Creates a single website listing
 * Maps to backend: router.post('/websites', validate(addWebsiteSchema), createSingleListing)
 *
 * @param {Object} websiteData - Payload matching websiteSchema
 * @returns {Promise<Object>} Created website response data
 */
export const createSingleListing = async (websiteData) => {
  try {
    const { data } = await api.post("/v1/seller/websites", websiteData);
    return data;
  } catch (error) {
    throw toError(error, "Failed to submit website listing.");
  }
};

/**
 * Fetch Main Categories List
 * Maps to backend: router.get('/categories', getMainCategories) -> /v1/seller/categories
 *
 * @returns {Promise<Array<string>>}
 */
export const getMainCategories = async () => {
  try {
    const { data } = await api.get("/v1/seller/categories");
    return data?.data?.categories || [];
  } catch (error) {
    throw toError(error, "Failed to load categories.");
  }
};

/**
 * Fetch Subcategories for a given category
 * Maps to backend: router.get('/subcategories', validate(getSubCategoriesQuerySchema), getSubCategoriesByCategory) -> /v1/seller/subcategories?category={category}
 *
 * @param {string} category - Category name
 * @returns {Promise<Array<string>>}
 */
export const getSubCategoriesByCategory = async (category) => {
  try {
    if (!category) return [];
    const { data } = await api.get("/v1/seller/subcategories", {
      params: { category },
    });
    return data?.data?.subCategories || [];
  } catch (error) {
    throw toError(error, "Failed to load subcategories.");
  }
};

/**
 * Fetch Languages Dropdown
 * Maps to backend: router.get('/languages', getLanguagesDropdown) -> /v1/seller/languages
 */
export const getLanguagesDropdown = async () => {
  try {
    const { data } = await api.get("/v1/public/languages");
    return data?.data?.languages || data?.languages || data?.data || [];
  } catch (error) {
    throw toError(error, "Failed to load languages.");
  }
};

/**
 * Fetch Countries Dropdown
 * Maps to backend: router.get('/countries', getCountriesDropdown) -> /v1/seller/countries
 */
export const getCountriesDropdown = async () => {
  try {
    const { data } = await api.get("/v1/public/countries");
    return data?.data?.countries || data?.countries || data?.data || [];
  } catch (error) {
    throw toError(error, "Failed to load countries.");
  }
};

/**
 * Uploads bulk website listings via CSV
 * Maps to backend: router.post('/websites/bulk-csv', uploadCsv.single('file'), uploadBulkCsvListings)
 *
 * @param {File} file - CSV file
 * @returns {Promise<Object>} Upload response data
 */
export const uploadBulkCsv = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post("/v1/seller/websites/bulk-csv", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  } catch (error) {
    throw toError(error, "Failed to upload CSV file.");
  }
};

/**
 * Fetches seller website listings with optional query parameters
 * Maps to backend: router.get('/websites', getMyListings) -> http://localhost:8000/api/v1/seller/websites
 *
 * @param {Object} params - Query parameters: { page, limit, status, category, country, search }
 * @returns {Promise<Object>} Retrieved listings data object
 */
export const getSellerWebsites = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/seller/websites", { params });
    return data; // { success, statusCode, message, data }
  } catch (error) {
    throw toError(error, "Failed to fetch website listings.");
  }
};

/**
 * Fetches single seller website details by slug
 * Maps to backend: router.get('/websites/:slug', validate(websiteSlugParamSchema), getMyWebsiteDetails) -> /v1/seller/websites/:slug
 *
 * @param {string} slug - Website slug
 * @returns {Promise<Object>} { success, statusCode, message, data: website }
 */
export const getMyWebsiteDetails = async (slug) => {
  try {
    const { data } = await api.get(`/v1/seller/websites/${slug}`);
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch website details.");
  }
};

/**
 * Updates a seller website listing by slug
 * Maps to backend: router.patch('/websites/:slug', validate(updateWebsiteSchema), updateMyListing) -> /v1/seller/websites/:slug
 *
 * @param {string} slug - Website slug
 * @param {Object} websiteData - Partial or full website update payload
 * @returns {Promise<Object>} Updated website response data
 */
export const updateMyListing = async (slug, websiteData) => {
  try {
    const { data } = await api.patch(`/v1/seller/websites/${slug}`, websiteData);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update website listing.");
  }
};

/**
 * Fetches all websites for admin review with filtering & pagination
 * Maps to backend: router.get('/websites', validate(adminListWebsitesQuerySchema), getAllWebsitesForAdmin) -> /v1/admin/websites
 *
 * @param {Object} params - { page, limit, status, category, country, search, sellerId }
 * @returns {Promise<Object>}
 */
export const getAdminWebsites = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/websites", { params });
    return data; // { success, statusCode, message, data: { websites, total, page, totalPages, summaryCounts } }
  } catch (error) {
    throw toError(error, "Failed to fetch admin websites list.");
  }
};

/**
 * Fetches single website details for admin
 * Maps to backend: router.get('/websites/:websiteId', validate(websiteIdParamSchema), getWebsiteDetailsForAdmin) -> /v1/admin/websites/:websiteId
 *
 * @param {string} websiteSlug
 * @returns {Promise<Object>}
 */
export const getAdminWebsiteDetail = async (websiteSlug) => {
  try {
    const { data } = await api.get(`/v1/admin/websites/${websiteSlug}`);
    return data; // { success, statusCode, message, data: website }
  } catch (error) {
    throw toError(error, "Failed to fetch website details.");
  }
};

/**
 * Review and verify / reject website listing by admin
 * Maps to backend: router.patch('/websites/:websiteId/review', validate(adminReviewWebsiteSchema), updateWebsiteVerificationStatus)
 *
 * @param {string} websiteId
 * @param {Object} reviewData - { status, adminReviewNotes, mozDA, ahrefsDR, semrushAS, monthlyTraffic, domainAge }
 * @returns {Promise<Object>}
 */
export const reviewWebsiteStatus = async (websiteId, reviewData) => {
  try {
    const { data } = await api.patch(`/v1/admin/websites/${websiteId}/review`, reviewData);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update website status.");
  }
};

/**
 * Fetch all portfolio (in-house) websites for admin
 * Maps to backend: router.get('/portfolio', getAdminPortfolioList) -> /v1/admin/portfolio
 *
 * @param {Object} params
 * @returns {Promise<Object>}
 */
export const getAdminPortfolioList = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/portfolio", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch portfolio websites.");
  }
};

/**
 * Fetch single portfolio website details for admin
 * Maps to backend: router.get('/portfolio/:identifier', validate(portfolioIdentifierParamSchema), getAdminPortfolioDetails) -> /v1/admin/portfolio/:identifier
 *
 * @param {string} identifier - Portfolio ID or slug
 * @returns {Promise<Object>}
 */
export const getAdminPortfolioDetails = async (identifier) => {
  try {
    const { data } = await api.get(`/v1/admin/portfolio/${identifier}`);
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch portfolio website details.");
  }
};

/**
 * Create a new portfolio website in admin
 * Maps to backend: router.post('/portfolio', upload.single('thumbnail'), validate(createPortfolioSchema), createPortfolio) -> /v1/admin/portfolio
 *
 * @param {FormData|Object} portfolioData
 * @returns {Promise<Object>}
 */
export const createPortfolio = async (portfolioData) => {
  try {
    const config =
      portfolioData instanceof FormData
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : {};
    const { data } = await api.post("/v1/admin/portfolio", portfolioData, config);
    return data;
  } catch (error) {
    throw toError(error, "Failed to create portfolio website.");
  }
};

/**
 * Update an existing portfolio website in admin
 * Maps to backend: router.patch('/portfolio/:identifier', upload.single('thumbnail'), validate(updatePortfolioSchema), modifyPortfolio) -> /v1/admin/portfolio/:identifier
 *
 * @param {string} identifier - Portfolio ID or slug
 * @param {FormData|Object} portfolioData
 * @returns {Promise<Object>}
 */
export const modifyPortfolio = async (identifier, portfolioData) => {
  try {
    const config =
      portfolioData instanceof FormData
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : {};
    const { data } = await api.patch(`/v1/admin/portfolio/${identifier}`, portfolioData, config);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update portfolio website.");
  }
};

/**
 * Delete a portfolio website in admin
 * Maps to backend: router.delete('/portfolio/:identifier', validate(portfolioIdentifierParamSchema), removePortfolio) -> /v1/admin/portfolio/:identifier
 *
 * @param {string} identifier - Portfolio ID or slug
 * @returns {Promise<Object>}
 */
export const removePortfolio = async (identifier) => {
  try {
    const { data } = await api.delete(`/v1/admin/portfolio/${identifier}`);
    return data;
  } catch (error) {
    throw toError(error, "Failed to delete portfolio website.");
  }
};

/**
 * Toggle / update portfolio website status in admin
 * Maps to backend: router.patch('/portfolio/:identifier/status', validate(togglePortfolioStatusSchema), updatePortfolioStatus) -> /v1/admin/portfolio/:identifier/status
 *
 * @param {string} identifier - Portfolio ID or slug
 * @param {Object} statusData
 * @returns {Promise<Object>}
 */
export const updatePortfolioStatus = async (identifier, statusData = {}) => {
  try {
    const { data } = await api.patch(`/v1/admin/portfolio/${identifier}/status`, statusData);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update portfolio website status.");
  }
};


export const checkDomainStats = async (domain) => {
  try {
    const { data } = await api.get("/v1/seller/check-domain", {
      params: { domain },
    });
    return data;
  } catch (error) {
    throw toError(error, "Failed to check domain.");
  }
};

export const submitWebsiteListing = async (slug, payload) => {
  try {
    const { data } = await api.post(`/v1/seller/websites/${slug}/listings`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to submit website listing.");
  }
};

export const adminGetWebsiteListings = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/website-listings", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch duplicate website listings.");
  }
};

export const adminReviewWebsiteListing = async (listingId, reviewData) => {
  try {
    const { data } = await api.patch(`/v1/admin/website-listings/${listingId}/review`, reviewData);
    return data;
  } catch (error) {
    throw toError(error, "Failed to review website listing.");
  }
};

export const getPublicSellerProfile = async (slug, params = {}) => {
  try {
    const { data } = await api.get(`/v1/public/sellers/${slug}`, { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch seller public profile.");
  }
};

export const getPublicInhouseWebsites = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/public/inhouse-websites", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch in-house websites.");
  }
};

export const getAdminInhouseWebsites = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/inhouse-websites", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch in-house websites.");
  }
};

export const createAdminInhouseWebsite = async (formData) => {
  try {
    const config =
      formData instanceof FormData
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : {};
    const { data } = await api.post("/v1/admin/inhouse-websites", formData, config);
    return data;
  } catch (error) {
    throw toError(error, "Failed to create in-house website.");
  }
};

export const updateAdminInhouseWebsite = async (slug, formData) => {
  try {
    const config =
      formData instanceof FormData
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : {};
    const { data } = await api.patch(`/v1/admin/inhouse-websites/${slug}`, formData, config);
    return data;
  } catch (error) {
    throw toError(error, "Failed to update in-house website.");
  }
};

export const deleteAdminInhouseWebsite = async (slug) => {
  try {
    const { data } = await api.delete(`/v1/admin/inhouse-websites/${slug}`);
    return data;
  } catch (error) {
    throw toError(error, "Failed to delete in-house website.");
  }
};

/**
 * Seller: Submit Website Placement Request (Sponsored / Top Seller)
 * Maps to backend: router.post('/websites/:slug/placement-request', validate(sellerPlacementRequestSchema), submitWebsitePlacementRequest)
 */
export const submitWebsitePlacementRequest = async (slug, payload) => {
  try {
    const { data } = await api.post(`/v1/seller/websites/${slug}/placement-request`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to submit placement request.");
  }
};

/**
 * Admin: Get Website Placement Requests
 * Maps to backend: router.get('/websites/placement-requests', validate(adminPlacementRequestsQuerySchema), getWebsitePlacementRequestsForAdmin)
 */
export const getWebsitePlacementRequestsForAdmin = async (params = {}) => {
  try {
    const { data } = await api.get("/v1/admin/websites/placement-requests", { params });
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch placement requests.");
  }
};

/**
 * Admin: Review Website Placement Request (Approve / Reject)
 * Maps to backend: router.patch('/websites/placement-requests/:offerId', validate(adminReviewPlacementRequestSchema), handleReviewWebsitePlacementRequest)
 */
export const reviewWebsitePlacementRequest = async (offerId, payload) => {
  try {
    const { data } = await api.patch(`/v1/admin/websites/placement-requests/${offerId}`, payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to review placement request.");
  }
};
