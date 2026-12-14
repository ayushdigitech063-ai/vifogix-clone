import DuplicateWebsiteForm from "./DuplicateWebsiteForm";
import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Globe,
  DollarSign,
  Clock,
  Link2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Sparkles,
  BarChart2,
  Upload,
  FileSpreadsheet,
  Download,
  X,
} from "lucide-react";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../hooks/useAuth";
import {
  createSingleListing,
  uploadBulkCsv,
  getMainCategories,
  getSubCategoriesByCategory,
  getLanguagesDropdown,
  getCountriesDropdown,
  checkDomainStats,
  getMyWebsiteDetails,
  updateMyListing,
} from "../../services/websiteService";
import { addWebsiteSchema, updateWebsiteSchema, csvWebsiteRowSchema } from "../../schemas";

const languages = [
  "English",
  "Spanish",
  "French",
  "German",
  "Italian",
  "Portuguese",
  "Hindi",
  "Arabic",
];

const AddWebsite = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { slug } = useParams();
  const isEditMode = Boolean(slug);

  const [loading, setLoading] = useState(false);
  const [isDuplicateDomain, setIsDuplicateDomain] = useState(false);
  const [duplicateSlug, setDuplicateSlug] = useState("");
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [initialForm, setInitialForm] = useState(null);
  const [errors, setErrors] = useState({});

  const [categoriesList, setCategoriesList] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [subCategoriesList, setSubCategoriesList] = useState([]);
  const [subCategoriesLoading, setSubCategoriesLoading] = useState(false);
  const [languagesList, setLanguagesList] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [customCategory, setCustomCategory] = useState("");
  const [customSubCategory, setCustomSubCategory] = useState("");
  const [showCustomSubInput, setShowCustomSubInput] = useState(false);

  // Bulk CSV Upload State
  const [csvFile, setCsvFile] = useState(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvResult, setCsvResult] = useState(null);
  const [csvError, setCsvError] = useState("");
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    domain: "",
    category: "",
    subCategories: [],
    categories: [],
    countries: [],
    languages: [],
    description: "",
    adult: false,
    gambling: false,
    casinoOrBetting: false,
    country: "",
    language: "English",
    // Metrics (can be null/empty)
    mozDA: "",
    ahrefsDR: "",
    semrushAS: "",
    monthlyTraffic: "",
    domainAge: "",
    // Commercial Details
    price: "",
    contentWritingPrice: "",
    turnaroundDays: 3,
    maxLinksAllowed: 2,
    linkType: "DoFollow",
    samplePostUrl: "",
    noOfDeals: "",
    semrushTraffic: "",
    ahrefsTraffic: "",
    followedBacklinks: "",
    noFollowedBacklinks: "",
  });

  // Fetch main categories on mount
  useEffect(() => {
    let mounted = true;
    const fetchCategories = async () => {
      setCategoriesLoading(true);
      try {
        const cats = await getMainCategories();
        if (mounted) {
          const list = Array.isArray(cats) ? [...cats] : [];
          if (!list.includes("Custom")) list.push("Custom");
          setCategoriesList(list);
        }
      } catch (err) {
        if (mounted) {
          toast.error(err.message || "Failed to load categories.");
        }
      } finally {
        if (mounted) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();
    getLanguagesDropdown()
      .then((langs) => {
        if (mounted && Array.isArray(langs)) setLanguagesList(langs);
      })
      .catch(() => {});
    getCountriesDropdown()
      .then((countries) => {
        if (mounted && Array.isArray(countries)) setCountriesList(countries);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Load existing website details when editing
  useEffect(() => {
    if (!isEditMode || !slug) {
      setInitialLoading(false);
      return;
    }

    let mounted = true;
    const fetchWebsiteForEdit = async () => {
      setInitialLoading(true);
      try {
        const res = await getMyWebsiteDetails(slug);
        if (!mounted) return;
        const site = res?.data?.website || res?.data || res;
        if (site) {
          const loadedForm = {
            domain: site.domain || "",
            category: site.category || "",
            subCategories: Array.isArray(site.subCategories) ? site.subCategories : [],
            categories:
              Array.isArray(site.categories) && site.categories.length > 0
                ? site.categories
                : site.category
                ? [{ category: site.category, subCategories: Array.isArray(site.subCategories) ? site.subCategories : [] }]
                : [],
            countries: Array.isArray(site.countries)
              ? site.countries
              : [site.country, ...(site.otherCountries || [])].filter(Boolean),
            languages: Array.isArray(site.languages)
              ? site.languages
              : site.language
              ? [site.language]
              : [],
            description: site.description || "",
            adult: Boolean(site.allowAdult ?? site.adult),
            gambling: Boolean(site.allowGambling ?? site.gambling),
            casinoOrBetting: Boolean(site.allowCasinoBetting ?? site.casinoOrBetting),
            country: site.country || "",
            language: site.language || "English",
            mozDA: site.mozDA ?? "",
            ahrefsDR: site.ahrefsDR ?? "",
            semrushAS: site.semrushAS ?? "",
            monthlyTraffic: site.monthlyTraffic || "",
            domainAge: site.domainAge || "",
            price: site.price ?? "",
            contentWritingPrice: site.contentWritingPrice ?? "",
            turnaroundDays: site.turnaroundDays ?? 3,
            maxLinksAllowed: site.maxLinksAllowed ?? 2,
            linkType: site.linkType || "DoFollow",
            samplePostUrl: site.samplePostUrl || "",
            noOfDeals: site.totalDeals ?? "",
            semrushTraffic: site.semrushTraffic || "",
            ahrefsTraffic: site.ahrefsTraffic || "",
            followedBacklinks: site.followedBacklinks || "",
            noFollowedBacklinks: site.noFollowedBacklinks || "",
          };
          setForm(loadedForm);
          setInitialForm(loadedForm);
        }
      } catch (err) {
        if (mounted) {
          toast.error(err.message || "Failed to load website details.");
        }
      } finally {
        if (mounted) setInitialLoading(false);
      }
    };

    fetchWebsiteForEdit();
    return () => {
      mounted = false;
    };
  }, [isEditMode, slug, toast]);

  // Fetch subcategories whenever selected category changes
  useEffect(() => {
    let mounted = true;
    if (!form.category || form.category === "Custom") {
      return;
    }

    const fetchSubCategories = async () => {
      setSubCategoriesLoading(true);
      try {
        const subs = await getSubCategoriesByCategory(form.category);
        if (mounted) {
          setSubCategoriesList(subs);
        }
      } catch (err) {
        if (mounted) {
          toast.error(err.message || "Failed to load subcategories.");
        }
      } finally {
        if (mounted) {
          setSubCategoriesLoading(false);
        }
      }
    };

    fetchSubCategories();
    return () => {
      mounted = false;
    };
  }, [form.category, toast]);

  const handleDomainBlur = async () => {
    if (isEditMode) return;
    const raw = form.domain?.trim();
    if (!raw) return;
    try {
      const res = await checkDomainStats(raw);
      const isAlreadyListed = Boolean(
        res?.data?.isAlreadyListed ?? res?.isAlreadyListed
      );
      if (!isAlreadyListed) return;
      const slug =
        res?.data?.existingWebsite?.slug ||
        res?.slug ||
        res?.data?.website?.slug ||
        res?.website?.slug ||
        "";
      setDuplicateSlug(slug);
      setIsDuplicateDomain(true);
    } catch {
      // ignore check error
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => {
      const updated = {
        ...prev,
        [name]:
          type === "checkbox"
            ? checked
            : type === "number"
            ? value === ""
              ? ""
              : Number(value)
            : value,
      };
      // Reset subcategories if category changes
      if (name === "category" && value !== prev.category) {
        updated.subCategories = [];
      }
      return updated;
    });
    if (name === "category") {
      setCustomCategory("");
      setCustomSubCategory("");
      setShowCustomSubInput(false);
      setErrors((prev) => ({
        ...prev,
        customCategory: "",
        customSubCategory: "",
      }));
      if (!value || value === "Custom") {
        setSubCategoriesList([]);
      }
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubCategoryToggle = (sub) => {
    setForm((prev) => {
      const exists = prev.subCategories.includes(sub);
      const updatedSubs = exists
        ? prev.subCategories.filter((item) => item !== sub)
        : [...prev.subCategories, sub];
      return { ...prev, subCategories: updatedSubs };
    });
    if (errors.subCategories) {
      setErrors((prev) => ({ ...prev, subCategories: "" }));
    }
  };

  const handleCountryToggle = (c) => {
    setForm((prev) => {
      const exists = prev.countries.includes(c);
      const updated = exists
        ? prev.countries.filter((item) => item !== c)
        : [...prev.countries, c];
      return { ...prev, countries: updated };
    });
    if (errors.country || errors.countries) {
      setErrors((prev) => ({ ...prev, country: "", countries: "" }));
    }
  };

  const handleLanguageToggle = (lang) => {
    setForm((prev) => {
      const exists = prev.languages.includes(lang);
      const updated = exists
        ? prev.languages.filter((item) => item !== lang)
        : [...prev.languages, lang];
      return { ...prev, languages: updated };
    });
    if (errors.language || errors.languages) {
      setErrors((prev) => ({ ...prev, language: "", languages: "" }));
    }
  };

  const buildCategoriesPayload = () => {
    const isCustom = form.category === "Custom";
    const activeCategory = isCustom ? customCategory.trim() : form.category.trim();
    const activeSubs = isCustom
      ? customSubCategory.trim()
        ? [customSubCategory.trim()]
        : []
      : showCustomSubInput && customSubCategory.trim()
      ? Array.from(new Set([...form.subCategories, customSubCategory.trim()]))
      : form.subCategories;

    const groups = [...(form.categories || [])];
    if (activeCategory) {
      const existingIdx = groups.findIndex(
        (g) => g.category.toLowerCase() === activeCategory.toLowerCase()
      );
      if (existingIdx >= 0) {
        groups[existingIdx] = {
          category: groups[existingIdx].category,
          subCategories: Array.from(
            new Set([...groups[existingIdx].subCategories, ...activeSubs])
          ),
        };
      } else {
        groups.push({ category: activeCategory, subCategories: activeSubs });
      }
    }
    return groups;
  };

  const handleAddCategoryGroup = () => {
    const isCustom = form.category === "Custom";
    const activeCategory = isCustom ? customCategory.trim() : form.category.trim();
    const activeSubs = isCustom
      ? customSubCategory.trim()
        ? [customSubCategory.trim()]
        : []
      : showCustomSubInput && customSubCategory.trim()
      ? Array.from(new Set([...form.subCategories, customSubCategory.trim()]))
      : form.subCategories;

    if (!activeCategory) {
      toast.error("Please select or enter a category first.");
      return;
    }

    setForm((prev) => {
      const groups = [...(prev.categories || [])];
      const existingIdx = groups.findIndex(
        (g) => g.category.toLowerCase() === activeCategory.toLowerCase()
      );
      if (existingIdx >= 0) {
        groups[existingIdx] = {
          category: groups[existingIdx].category,
          subCategories: Array.from(
            new Set([...groups[existingIdx].subCategories, ...activeSubs])
          ),
        };
      } else {
        groups.push({ category: activeCategory, subCategories: activeSubs });
      }
      return {
        ...prev,
        categories: groups,
        category: "",
        subCategories: [],
      };
    });
    setCustomCategory("");
    setCustomSubCategory("");
    setShowCustomSubInput(false);
    setSubCategoriesList([]);
    setErrors((prev) => ({
      ...prev,
      categories: "",
      category: "",
      subCategories: "",
    }));
  };

  const handleRemoveCategoryGroup = (catName) => {
    setForm((prev) => {
      const isCurrent = prev.category?.toLowerCase() === catName.toLowerCase();
      return {
        ...prev,
        categories: (prev.categories || []).filter(
          (g) => g.category.toLowerCase() !== catName.toLowerCase()
        ),
        ...(isCurrent ? { category: "", subCategories: [] } : {}),
      };
    });
  };

  const validate = () => {
    const categoriesPayload = buildCategoriesPayload();
    const dataToValidate = {
      ...form,
      categories: categoriesPayload,
      countries: form.countries,
      languages: form.languages,
    };
    const result = addWebsiteSchema.safeParse(dataToValidate);
    if (result.success) return {};

    const next = {};
    const fieldErrors = result.error.flatten().fieldErrors;
    for (const [key, msgs] of Object.entries(fieldErrors)) {
      if (msgs && msgs[0]) next[key] = msgs[0];
    }
    if (next.countries && !next.country) next.country = next.countries;
    if (next.languages && !next.language) next.language = next.languages;
    if (next.categories && !next.category) next.category = next.categories;
    return next;
  };

  // CSV file change & client-side validation
  const handleCsvChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset previous feedback
    setCsvError("");
    setCsvResult(null);

    // Validate extension
    const isCsv = file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv" || file.type === "application/vnd.ms-excel";
    if (!isCsv) {
      const msg = "Please upload a valid .csv file format.";
      setCsvError(msg);
      toast.error(msg);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      const msg = "CSV file size must not exceed 10MB.";
      setCsvError(msg);
      toast.error(msg);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Pre-validate first rows in browser using csvWebsiteRowSchema
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length <= 1) {
        const msg = "CSV file is empty or missing data rows.";
        setCsvError(msg);
        toast.error(msg);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      const headers = lines[0].split(",").map((h) => h.trim().replace(/^["']|["']$/g, ""));
      const requiredHeaders = ["domain", "country", "price"];
      const missing = requiredHeaders.filter(
        (req) => !headers.some((h) => h.toLowerCase() === req.toLowerCase())
      );

      if (missing.length > 0) {
        const msg = `CSV missing required columns: ${missing.join(", ")}`;
        setCsvError(msg);
        toast.error(msg);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      // Check first data row with csvWebsiteRowSchema
      if (lines.length > 1) {
        const firstValues = lines[1].split(",").map((v) => v.trim().replace(/^["']|["']$/g, ""));
        const rowObj = {};
        headers.forEach((h, idx) => {
          rowObj[h] = firstValues[idx] ?? "";
        });

        const sampleResult = csvWebsiteRowSchema.safeParse(rowObj);
        if (!sampleResult.success) {
          const firstIssue = sampleResult.error.issues[0]?.message;
          toast.warning(`Sample row warning: ${firstIssue}`);
        }
      }

      setCsvFile(file);
    } catch {
      // Fallback: accept file if text parsing is unsupported
      setCsvFile(file);
    }
  };

  const handleUploadCsv = async () => {
    if (!csvFile) {
      toast.error("Please select a CSV file first.");
      return;
    }

    setCsvUploading(true);
    setCsvError("");
    setCsvResult(null);

    try {
      const res = await uploadBulkCsv(csvFile);
      const data = res?.data || res;
      setCsvResult(data);

      const inserted = data?.successfullyInserted ?? 0;
      const failed = data?.failedOrSkipped ?? 0;

      if (inserted > 0) {
        toast.success(`Successfully uploaded ${inserted} website(s)!`);
      }
      if (failed > 0) {
        toast.warning(`${failed} row(s) had errors or duplicates.`);
      }

      // Clear input
      setCsvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      const msg = err.message || "Failed to upload CSV file.";
      setCsvError(msg);
      toast.error(msg);
    } finally {
      setCsvUploading(false);
    }
  };

  const downloadSampleCsv = () => {
    const csvContent =
      "domain,country,category,price,turnaroundDays,language,mozDA,ahrefsDR,semrushAS,monthlyTraffic,domainAge,samplePostUrl\n" +
      "techcrunch.com,United States,Technology,250,3,English,92,90,88,10M+,15 years,https://techcrunch.com/sample\n" +
      "searchengineland.com,United States,SEO & Marketing,180,2,English,85,82,80,500K,12 years,https://searchengineland.com/sample\n";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "websites_sample_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const buildUpdatePayload = () => {
    if (!initialForm) return {};

    const updated = {};

    if (JSON.stringify(form.categories || []) !== JSON.stringify(initialForm.categories || [])) {
      updated.categories = form.categories;
    }
    if (JSON.stringify(form.countries || []) !== JSON.stringify(initialForm.countries || [])) {
      updated.countries = form.countries;
    }
    if (JSON.stringify(form.languages || []) !== JSON.stringify(initialForm.languages || [])) {
      updated.languages = form.languages;
    }
    if (String(form.price) !== String(initialForm.price)) {
      updated.price = form.price;
    }
    if (
      String(form.contentWritingPrice === "" ? 0 : form.contentWritingPrice) !==
      String(initialForm.contentWritingPrice === "" ? 0 : initialForm.contentWritingPrice)
    ) {
      updated.contentWritingPrice =
        form.contentWritingPrice === "" ? 0 : form.contentWritingPrice;
    }
    if (
      String(form.linkInsertionPrice ?? "") !==
      String(initialForm.linkInsertionPrice ?? "")
    ) {
      updated.linkInsertionPrice =
        form.linkInsertionPrice === "" ? null : form.linkInsertionPrice;
    }
    if (String(form.turnaroundDays) !== String(initialForm.turnaroundDays)) {
      updated.turnaroundDays = form.turnaroundDays;
    }
    if (String(form.maxLinksAllowed) !== String(initialForm.maxLinksAllowed)) {
      updated.maxLinksAllowed = form.maxLinksAllowed;
    }
    if (form.linkType !== initialForm.linkType) {
      updated.linkType = form.linkType;
    }
    if ((form.samplePostUrl?.trim() || "") !== (initialForm.samplePostUrl?.trim() || "")) {
      updated.samplePostUrl = form.samplePostUrl?.trim() || "";
    }
    if ((form.description?.trim() || "") !== (initialForm.description?.trim() || "")) {
      updated.description = form.description?.trim() || "";
    }
    if (Boolean(form.adult) !== Boolean(initialForm.adult)) {
      updated.allowAdult = Boolean(form.adult);
    }
    if (Boolean(form.gambling) !== Boolean(initialForm.gambling)) {
      updated.allowGambling = Boolean(form.gambling);
    }
    if (Boolean(form.casinoOrBetting) !== Boolean(initialForm.casinoOrBetting)) {
      updated.allowCasinoBetting = Boolean(form.casinoOrBetting);
    }
    if (String(form.mozDA ?? "") !== String(initialForm.mozDA ?? "")) {
      updated.mozDA = form.mozDA === "" ? null : form.mozDA;
    }
    if (String(form.ahrefsDR ?? "") !== String(initialForm.ahrefsDR ?? "")) {
      updated.ahrefsDR = form.ahrefsDR === "" ? null : form.ahrefsDR;
    }
    if (String(form.semrushAS ?? "") !== String(initialForm.semrushAS ?? "")) {
      updated.semrushAS = form.semrushAS === "" ? null : form.semrushAS;
    }
    if ((form.monthlyTraffic?.trim() || "") !== (initialForm.monthlyTraffic?.trim() || "")) {
      updated.monthlyTraffic = form.monthlyTraffic?.trim() || null;
    }
    if ((form.domainAge?.trim() || "") !== (initialForm.domainAge?.trim() || "")) {
      updated.domainAge = form.domainAge?.trim() || null;
    }
    if (String(form.noOfDeals ?? "") !== String(initialForm.noOfDeals ?? "")) {
      updated.totalDeals = form.noOfDeals === "" ? 0 : form.noOfDeals;
    }
    if ((form.semrushTraffic?.trim() || "") !== (initialForm.semrushTraffic?.trim() || "")) {
      updated.semrushTraffic = form.semrushTraffic?.trim() || null;
    }
    if ((form.ahrefsTraffic?.trim() || "") !== (initialForm.ahrefsTraffic?.trim() || "")) {
      updated.ahrefsTraffic = form.ahrefsTraffic?.trim() || null;
    }
    if ((form.followedBacklinks?.trim() || "") !== (initialForm.followedBacklinks?.trim() || "")) {
      updated.followedBacklinks = form.followedBacklinks?.trim() || null;
    }
    if ((form.noFollowedBacklinks?.trim() || "") !== (initialForm.noFollowedBacklinks?.trim() || "")) {
      updated.noFollowedBacklinks = form.noFollowedBacklinks?.trim() || null;
    }

    return updated;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isEditMode) {
      const updatePayload = buildUpdatePayload();
      const result = updateWebsiteSchema.safeParse(updatePayload);

      if (!result.success) {
        const next = {};
        const flattened = result.error.flatten();
        for (const [key, msgs] of Object.entries(flattened.fieldErrors)) {
          if (msgs && msgs[0]) next[key] = msgs[0];
        }
        setErrors(next);
        toast.error(
          flattened.formErrors?.[0] || "Please fill in all required fields accurately."
        );
        return;
      }

      setErrors({});
      setLoading(true);
      try {
        const allowedUpdateKeys = [
          "isCustomCategory",
          "categories",
          "countries",
          "languages",
          "price",
          "contentWritingPrice",
          "linkInsertionPrice",
          "turnaroundDays",
          "maxLinksAllowed",
          "linkType",
          "samplePostUrl",
          "description",
          "allowAdult",
          "allowGambling",
          "allowCasinoBetting",
          "mozDA",
          "ahrefsDR",
          "semrushAS",
          "monthlyTraffic",
          "domainAge",
          "totalDeals",
          "semrushTraffic",
          "ahrefsTraffic",
          "followedBacklinks",
          "noFollowedBacklinks",
        ];
        const cleanUpdatePayload = {};
        for (const key of allowedUpdateKeys) {
          if (
            Object.prototype.hasOwnProperty.call(updatePayload, key) &&
            result.data[key] !== undefined
          ) {
            cleanUpdatePayload[key] = result.data[key];
          }
        }
        // Call backend API: router.patch('/websites/:slug', validate(updateWebsiteSchema), updateMyListing)
        await updateMyListing(slug, cleanUpdatePayload);
        console.log("result", result.data)
        toast.success("Website listing updated successfully!");
        navigate("/publisher-dashboard/websites");
      } catch (err) {
        toast.error(err.message || "Failed to update website. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fill in all required fields accurately.");
      return;
    }

    setLoading(true);

    try {
      // Build clean payload matching Mongoose schema
      const isCustom = form.category === "Custom";
      const categoriesPayload = buildCategoriesPayload();
      const payload = {
        ...(isCustom ? { isCustomCategory: true } : {}),
        // sellerId: user?._id || user?.id,
        domain: form.domain,
        categories: categoriesPayload,
        countries: form.countries,
        description: form.description?.trim() || null,
        allowAdult: Boolean(form.adult),
        allowGambling: Boolean(form.gambling),
        allowCasinoBetting: Boolean(form.casinoOrBetting),
        languages: form.languages,
        mozDA: form.mozDA !== "" ? Number(form.mozDA) : null,
        ahrefsDR: form.ahrefsDR !== "" ? Number(form.ahrefsDR) : null,
        semrushAS: form.semrushAS !== "" ? Number(form.semrushAS) : null,
        monthlyTraffic: form.monthlyTraffic.trim() || null,
        domainAge: form.domainAge.trim() || null,
        price: Number(form.price),
        contentWritingPrice: Number(form.contentWritingPrice),
        linkInsertionPrice:
          form.linkInsertionPrice !== "" && form.linkInsertionPrice !== null
            ? Number(form.linkInsertionPrice)
            : null,
        turnaroundDays: Number(form.turnaroundDays) || 3,
        maxLinksAllowed: Number(form.maxLinksAllowed) || 2,
        linkType: form.linkType || "DoFollow",
        samplePostUrl: form.samplePostUrl?.trim() || null,
        totalDeals: form.noOfDeals !== "" ? Number(form.noOfDeals) : null,
        semrushTraffic: form.semrushTraffic,
        ahrefsTraffic:  form.ahrefsTraffic,
        followedBacklinks: form.followedBacklinks,
        noFollowedBacklinks: form.noFollowedBacklinks,
      };

      // Call backend API: router.post('/websites', validate(addWebsiteSchema), createSingleListing)
      await createSingleListing(payload);
      toast.success("Website submitted for verification successfully!");
      navigate("/publisher-dashboard");
    } catch (err) {
      const msg = err.message || "Failed to submit website. Please try again.";
      if (err.status === 409 || /already exists|duplicate/i.test(msg)) {
        setIsDuplicateDomain(true);
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
        <p className="text-sm font-semibold text-fg">Loading website details...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fade-in pb-12">
      {/* Top Navigation & Header */}
      <div>
        <Link
          to={isEditMode ? "/publisher-dashboard/websites" : "/publisher-dashboard"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-fg transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isEditMode ? "Back to My Websites" : "Back to Publisher Dashboard"}</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              Publisher Inventory
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-fg tracking-tight">
              {isEditMode ? "Edit Website" : "Add New Website"}
            </h1>
            <p className="text-sm text-muted mt-1">
              {isEditMode
                ? "Update your website metrics, pricing, and publishing details."
                : "List your verified domain. Our team verifies metrics before your listing goes live to buyers."}
            </p>
          </div>
        </div>
      </div>

      {!isEditMode && (
      <>
      {/* Bulk CSV Upload Card */}
      <div className="rounded-2xl border border-dashed border-primary/30 bg-primary/[0.02] p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-fg flex items-center gap-2">
                Upload CSV
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  Bulk Websites
                </span>
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Upload multiple website listings at once using a CSV sheet.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted hover:text-fg hover:border-primary/40 transition"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            <span>Sample CSV Template</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="sm:col-span-2">
            <label
              htmlFor="csv-upload-input"
              className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/70 px-4 py-5 text-center cursor-pointer hover:border-primary/50 hover:bg-cream/40 transition group"
            >
              <Upload className="h-6 w-6 text-muted group-hover:text-primary transition mb-1.5" />
              <span className="text-xs font-semibold text-fg">
                {csvFile ? csvFile.name : "Click to choose CSV file or drag & drop"}
              </span>
              <span className="text-[11px] text-muted mt-0.5">
                {csvFile
                  ? `${(csvFile.size / 1024).toFixed(1)} KB ready to upload`
                  : "Supports .csv up to 10MB (Required headers: domain, country, price)"}
              </span>
              <input
                id="csv-upload-input"
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv,application/vnd.ms-excel"
                onChange={handleCsvChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={!csvFile || csvUploading}
              onClick={handleUploadCsv}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-light disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {csvUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Processing CSV...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Upload & Import CSV</span>
                </>
              )}
            </button>

            {csvFile && (
              <button
                type="button"
                onClick={() => {
                  setCsvFile(null);
                  setCsvError("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-muted hover:text-accent-red transition"
              >
                <X className="h-3 w-3" />
                <span>Remove selected file</span>
              </button>
            )}
          </div>
        </div>

        {/* Error Feedback */}
        {csvError && (
          <div className="flex items-start gap-2 rounded-xl border border-accent-red/20 bg-accent-red/5 p-3 text-xs text-accent-red">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{csvError}</span>
          </div>
        )}

        {/* Success / Result Feedback */}
        {csvResult && (
          <div className="rounded-xl border border-border bg-surface p-4 text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold text-fg">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span>Bulk Processing Summary:</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="rounded-lg bg-cream/60 p-2">
                <div className="text-[10px] text-muted font-medium">Total Rows</div>
                <div className="text-sm font-bold text-fg">{csvResult.totalRowsInCsv ?? 0}</div>
              </div>
              <div className="rounded-lg bg-primary/10 p-2">
                <div className="text-[10px] text-primary font-medium">Successfully Added</div>
                <div className="text-sm font-bold text-primary">{csvResult.successfullyInserted ?? 0}</div>
              </div>
              <div className="rounded-lg bg-accent-yellow/10 p-2">
                <div className="text-[10px] text-accent-yellow font-medium">Failed / Skipped</div>
                <div className="text-sm font-bold text-accent-yellow">{csvResult.failedOrSkipped ?? 0}</div>
              </div>
            </div>

            {csvResult.errors && csvResult.errors.length > 0 && (
              <div className="mt-3 max-h-36 overflow-y-auto space-y-1 rounded-lg border border-border bg-cream/40 p-2">
                <p className="font-semibold text-muted text-[11px]">Row Error Details:</p>
                {csvResult.errors.map((errItem, idx) => (
                  <div key={idx} className="text-[11px] text-accent-red flex items-start gap-1.5">
                    <span></span>
                    <span>
                      {errItem.row ? `Row ${errItem.row}` : errItem.domain ? errItem.domain : "Row"}:{" "}
                      {typeof errItem.errors === "object"
                        ? Object.values(errItem.errors).join("; ")
                        : String(errItem.errors || "Failed")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative bg-background px-3 text-xs font-semibold uppercase tracking-wider text-muted">
          Or Add Single Website Manually
        </div>
      </div>
      </>
      )}

      {isDuplicateDomain ? (
        <DuplicateWebsiteForm
          domain={form.domain}
          slug={duplicateSlug}
          onCancel={() => {
            setIsDuplicateDomain(false);
            setDuplicateSlug(""); 
          }}
          onSubmitSuccess={() => navigate("/publisher-dashboard/websites")}
        />
      ) : (
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* 1. Basic Domain Information */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-fg flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              Domain & Identity
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Specify your website domain and general audience targeting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Domain */}
            <div className="sm:col-span-2">
              <label
                htmlFor="domain"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Website Domain <span className="text-accent-red">*</span>
              </label>
              <div className="relative">
                <input
                  id="domain"
                  name="domain"
                  type="text"
                  placeholder="e.g. techradar.com"
                  value={form.domain}
                onBlur={handleDomainBlur}
                  onChange={handleChange}
                  className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.domain ? "border-accent-red" : "border-border"
                  }`}
                />
              </div>
              {errors.domain ? (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.domain}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-muted">
                  Enter your root domain without protocol (e.g., example.com).
                </p>
              )}
            </div>

            {/* Category Dropdown */}
            <div>
              <label
                htmlFor="category"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Category <span className="text-accent-red">*</span>
              </label>
              <div className="relative">
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  disabled={categoriesLoading}
                  className={`w-full rounded-xl border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.category ? "border-accent-red" : "border-border"
                  } ${categoriesLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  <option value="">
                    {categoriesLoading ? "Loading categories..." : "Select Category"}
                  </option>
                  {categoriesList.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              {errors.category && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.category}</span>
                </p>
              )}

              {buildCategoriesPayload().length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {buildCategoriesPayload().map((group) => (
                    <div
                      key={group.category}
                      className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs"
                    >
                      <span className="font-semibold text-primary">
                        Category: <span className="text-fg">{group.category}</span>
                      </span>
                      <span className="text-muted">|</span>
                      <span className="font-semibold text-primary">
                        Subcategory:{" "}
                        <span className="font-medium text-fg">
                          {group.subCategories.join(", ")}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCategoryGroup(group.category)}
                        className="rounded-full p-0.5 text-muted hover:bg-primary/15 hover:text-fg transition cursor-pointer"
                        title={`Remove ${group.category}`}
                        aria-label={`Remove ${group.category}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Subcategories Dropdown / Multi-Select Chips or Custom Inputs */}
            {form.category === "Custom" ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="customCategory"
                    className="block text-xs font-semibold text-fg mb-1.5"
                  >
                    Custom Category <span className="text-accent-red">*</span>
                  </label>
                  <input
                    id="customCategory"
                    type="text"
                    name="customCategory"
                    value={customCategory}
                    onChange={(e) => {
                      setCustomCategory(e.target.value);
                      if (errors.customCategory) {
                        setErrors((prev) => ({ ...prev, customCategory: "" }));
                      }
                    }}
                    placeholder="Enter custom category"
                    className={`w-full rounded-xl border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                      errors.customCategory ? "border-accent-red" : "border-border"
                    }`}
                  />
                  {errors.customCategory && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.customCategory}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="customSubCategory"
                    className="block text-xs font-semibold text-fg mb-1.5"
                  >
                    Custom Subcategory <span className="text-accent-red">*</span>
                  </label>
                  <input
                    id="customSubCategory"
                    type="text"
                    name="customSubCategory"
                    value={customSubCategory}
                    onChange={(e) => {
                      setCustomSubCategory(e.target.value);
                      if (errors.customSubCategory) {
                        setErrors((prev) => ({ ...prev, customSubCategory: "" }));
                      }
                    }}
                    placeholder="Enter custom subcategory"
                    className={`w-full rounded-xl border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                      errors.customSubCategory ? "border-accent-red" : "border-border"
                    }`}
                  />
                  {errors.customSubCategory && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{errors.customSubCategory}</span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="subCategories"
                  className="block text-xs font-semibold text-fg mb-1.5"
                >
                  Subcategory <span className="text-[11px] font-normal text-muted">(Optional)</span>
                </label>
              
              {!form.category ? (
                <div className="rounded-xl border border-dashed border-border bg-cream/40 p-3 text-xs text-muted">
                  Please select a Category first to load subcategories.
                </div>
              ) : subCategoriesLoading ? (
                <div className="flex items-center gap-2 rounded-xl border border-border bg-surface p-3 text-xs text-muted">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span>Loading subcategories...</span>
                </div>
              ) : subCategoriesList.length === 0 ? (
                <div className="rounded-xl border border-border bg-surface p-3 text-xs text-muted">
                  No subcategories found for {form.category}.
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <select
                      id="subCategories"
                      value=""
                      onChange={(e) => {
                        if (e.target.value === "Custom") {
                          setShowCustomSubInput(true);
                        } else if (e.target.value) {
                          handleSubCategoryToggle(e.target.value);
                        }
                      }}
                      className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">-- Add Subcategory from list --</option>
                      {subCategoriesList
                        .filter((sub) => !form.subCategories.includes(sub))
                        .map((sub) => (
                          <option key={sub} value={sub}>
                            + {sub}
                          </option>
                        ))}
                      <option value="Custom">+ Custom</option>
                    </select>
                  </div>

                  {showCustomSubInput && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={customSubCategory}
                        onChange={(e) => {
                          setCustomSubCategory(e.target.value);
                          if (errors.subCategories) {
                            setErrors((prev) => ({ ...prev, subCategories: "" }));
                          }
                        }}
                        placeholder="Enter custom subcategory"
                        className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = customSubCategory.trim();
                          if (!trimmed) return;
                          if (!form.subCategories.includes(trimmed)) {
                            handleSubCategoryToggle(trimmed);
                          }
                          setCustomSubCategory("");
                          setShowCustomSubInput(false);
                        }}
                        className="shrink-0 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  )}

                  {/* Selected Subcategory Tags/Chips */}
                  {form.subCategories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {/* {form.subCategories.map((sub) => (
                        <span
                          key={sub}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
                        >
                          {sub}
                          <button
                            type="button"
                            onClick={() => handleSubCategoryToggle(sub)}
                            className="rounded-full p-0.5 hover:bg-primary/20 text-primary transition"
                            title="Remove subcategory"
                            aria-label={`Remove ${sub}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))} */}
                    </div>
                  )}
                </div>
              )}

              {errors.subCategories && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.subCategories}</span>
                </p>
              )}
              </div>
            )}

            {/* Add Category Group Button & Selected Category Groups */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleAddCategoryGroup}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/5 px-3.5 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10 cursor-pointer"
                >
                  <span>+ Add Category &amp; Subcategories</span>
                </button>
                {errors.categories && (
                  <p className="flex items-center gap-1 text-xs text-accent-red font-medium">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{errors.categories}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Brief description about your website, audience, and editorial guidelines..."
                className={`w-full rounded-xl border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.description ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.description && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.description}</span>
                </p>
              )}
            </div>

           

            {/* Target Countries */}
            <div>
              <label
                htmlFor="country"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Countries <span className="text-accent-red">*</span>
              </label>
              <select
                id="country"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleCountryToggle(e.target.value);
                  }
                }}
                className={`w-full rounded-xl border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.country ? "border-accent-red" : "border-border"
                }`}
              >
                <option value="">-- Add Country from list --</option>
                {countriesList
                  .map((c) => (typeof c === "string" ? c : c.name))
                  .filter((label) => !form.countries.includes(label))
                  .map((label) => (
                    <option key={label} value={label}>
                      + {label}
                    </option>
                  ))}
              </select>
              {form.countries.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {form.countries.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
                    >
                      {c}
                      <button
                        type="button"
                        onClick={() => handleCountryToggle(c)}
                        className="rounded-full p-0.5 hover:bg-primary/20 text-primary transition"
                        aria-label={`Remove ${c}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {errors.country && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.country}</span>
                </p>
              )}
            </div>

            {/* Languages */}
            <div>
              <label
                htmlFor="language"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Content Languages <span className="text-accent-red">*</span>
              </label>
              <select
                id="language"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleLanguageToggle(e.target.value);
                  }
                }}
                className={`w-full rounded-xl border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.language ? "border-accent-red" : "border-border"
                }`}
              >
                <option value="">-- Add Language from list --</option>
                {(languagesList.length > 0 ? languagesList : languages)
                  .map((lang) => (typeof lang === "string" ? lang : lang.name))
                  .filter((label) => !form.languages.includes(label))
                  .map((label) => (
                    <option key={label} value={label}>
                      + {label}
                    </option>
                  ))}
              </select>
              {form.languages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {form.languages.map((lang) => (
                    <span
                      key={lang}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
                    >
                      {lang}
                      <button
                        type="button"
                        onClick={() => handleLanguageToggle(lang)}
                        className="rounded-full p-0.5 hover:bg-primary/20 text-primary transition"
                        aria-label={`Remove ${lang}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {errors.language && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.language}</span>
                </p>
              )}
            </div>

            {/* Sample Post URL */}
            <div>
              <label
                htmlFor="samplePostUrl"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Sample Published Post URL <span className="text-muted font-normal">(optional)</span>
              </label>
              <input
                id="samplePostUrl"
                name="samplePostUrl"
                type="url"
                placeholder="https://example.com/blog/sample-post"
                value={form.samplePostUrl}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.samplePostUrl ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.samplePostUrl && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.samplePostUrl}</span>
                </p>
              )}
            </div>

            {/* Allowed Sensitive Topics (Optional) */}
            <div>
              <span className="block text-xs font-semibold text-fg mb-2.5">
                Accepted Topics (Optional)
              </span>
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                  <input
                    type="checkbox"
                    name="adult"
                    checked={Boolean(form.adult)}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Adult</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                  <input
                    type="checkbox"
                    name="gambling"
                    checked={Boolean(form.gambling)}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Gambling</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-fg cursor-pointer">
                  <input
                    type="checkbox"
                    name="casinoOrBetting"
                    checked={Boolean(form.casinoOrBetting)}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Casino or Betting Topics</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* 2. SEO & Authority Metrics (Optional) */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-fg flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-primary" />
              SEO & Authority Metrics
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Fill these if known. Our verification crawler will also cross-check these automatically.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {/* Moz DA */}
            <div>
              <label
                htmlFor="mozDA"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Moz DA (0-100)
              </label>
              <input
                id="mozDA"
                name="mozDA"
                type="number"
                min="0"
                max="100"
                placeholder="e.g. 52"
                value={form.mozDA}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.mozDA ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.mozDA && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-accent-red font-medium">
                  <AlertCircle className="h-3 w-3" />
                  <span>{errors.mozDA}</span>
                </p>
              )}
            </div>

            {/* Ahrefs DR */}
            <div>
              <label
                htmlFor="ahrefsDR"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Ahrefs DR (0-100)
              </label>
              <input
                id="ahrefsDR"
                name="ahrefsDR"
                type="number"
                min="0"
                max="100"
                placeholder="e.g. 64"
                value={form.ahrefsDR}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.ahrefsDR ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.ahrefsDR && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-accent-red font-medium">
                  <AlertCircle className="h-3 w-3" />
                  <span>{errors.ahrefsDR}</span>
                </p>
              )}
            </div>

            {/* Semrush AS */}
            <div>
              <label
                htmlFor="semrushAS"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Semrush AS (0-100)
              </label>
              <input
                id="semrushAS"
                name="semrushAS"
                type="number"
                min="0"
                max="100"
                placeholder="e.g. 48"
                value={form.semrushAS}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.semrushAS ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.semrushAS && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-accent-red font-medium">
                  <AlertCircle className="h-3 w-3" />
                  <span>{errors.semrushAS}</span>
                </p>
              )}
            </div>

            {/* Monthly Traffic */}
            <div>
              <label
                htmlFor="monthlyTraffic"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Organic Monthly Traffic
              </label>
              <input
                id="monthlyTraffic"
                name="monthlyTraffic"
                type="text"
                placeholder="e.g. 150K or 1.2M"
                value={form.monthlyTraffic}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Domain Age */}
            <div>
              <label
                htmlFor="domainAge"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Domain Age
              </label>
              <input
                id="domainAge"
                name="domainAge"
                type="text"
                placeholder="e.g. 8 Years"
                value={form.domainAge}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* no of deals */}

             <div>
              <label
                htmlFor="noOfDeals"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
               No. of Deals
              </label>
              <input
                id="noOfDeals"
                name="noOfDeals"
                type="text"
                placeholder="e.g. 8"
                value={form.noOfDeals}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
               
               {/* semrush Traffic */}
            
             <div>
              <label
                htmlFor="semrushTraffic"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
               Semrush Traffic
              </label>
              <input
                id="semrushTraffic"
                name="semrushTraffic"
                type="text"
                placeholder="e.g. 8"
                value={form.semrushTraffic}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Ahrefs Traffic */}
            <div>
              <label
                htmlFor="ahrefsTraffic"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
               Ahrefs Traffic
              </label>
              <input
                id="ahrefsTraffic"
                name="ahrefsTraffic"
                type="text"
                placeholder="e.g. 8"
                value={form.ahrefsTraffic}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          
               {/* followed Backlinks */}
               <div>
              <label
                htmlFor="followedBacklinks"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
               Backlinks (Ahrefs)
              </label>
              <input
                id="followedBacklinks"
                name="followedBacklinks"
                type="text"
                placeholder="e.g. 8"
                value={form.followedBacklinks}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* No-Followed Backlinks */}
            <div>
              <label
                htmlFor="noFollowedBacklinks"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
              Referring Domains (Ahrefs)
              </label>
              <input
                id="noFollowedBacklinks"
                name="noFollowedBacklinks"
                type="text"
                placeholder="e.g. 8"
                value={form.noFollowedBacklinks}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

          </div>
        </div>

        {/* 3. Commercial & Publishing Details */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-bold text-fg flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              Commercial & Link Guidelines
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Set your publishing rates, link insertion parameters, and delivery turnaround.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Link Insertion Price */}
            <div>
              <label
                htmlFor="linkInsertionPrice"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Link Insertion Price (₹)
              </label>
              <input
                id="linkInsertionPrice"
                name="linkInsertionPrice"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 50"
                value={form.linkInsertionPrice ?? ""}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.linkInsertionPrice ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.linkInsertionPrice && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.linkInsertionPrice}</span>
                </p>
              )}
            </div>

            {/* Guest Post Price */}
            <div>
              <label
                htmlFor="price"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Guest Post Publishing Price (₹) <span className="text-accent-red">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted text-sm font-semibold">
                  ₹
                </span>
                <input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="49.00"
                  value={form.price}
                  onChange={handleChange}
                  className={`w-full rounded-xl border bg-surface pl-8 pr-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.price ? "border-accent-red" : "border-border"
                  }`}
                />
              </div>
              {errors.price && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.price}</span>
                </p>
              )}
            </div>

            {/* Content Writing Price */}
            <div>
              <label
                htmlFor="contentWritingPrice"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Article Writing Addon Price (₹)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted text-sm font-semibold">
                  ₹
                </span>
                <input
                  id="contentWritingPrice"
                  name="contentWritingPrice"
                  type="number"
                  placeholder="79.00"
                  value={form.contentWritingPrice}
                  onChange={handleChange}
                  className={`w-full rounded-xl border bg-surface pl-8 pr-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    errors.contentWritingPrice ? "border-accent-red" : "border-border"
                  }`}
                />
              </div>
              {errors.contentWritingPrice && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.contentWritingPrice}</span>
                </p>
              )}
              <p className="mt-1 text-[11px] text-muted">
                Set to 0 if writing is free or not offered.
              </p>
            </div>

            {/* Turnaround Days */}
            <div>
              <label
                htmlFor="turnaroundDays"
                className="block text-xs font-semibold text-fg mb-1.5 flex items-center gap-1"
              >
                <Clock className="h-3.5 w-3.5 text-muted" />
                Turnaround Time (Days)
              </label>
              <input
                id="turnaroundDays"
                name="turnaroundDays"
                type="number"
                min="1"
                placeholder="3"
                value={form.turnaroundDays}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.turnaroundDays ? "border-accent-red" : "border-border"
                }`}
              />
              {errors.turnaroundDays && (
                <p className="mt-1 flex items-center gap-1 text-xs text-accent-red font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.turnaroundDays}</span>
                </p>
              )}
            </div>

            {/* Max Links Allowed */}
            <div>
              <label
                htmlFor="maxLinksAllowed"
                className="block text-xs font-semibold text-fg mb-1.5"
              >
                Max Links Allowed (1-5)
              </label>
              <select
                id="maxLinksAllowed"
                name="maxLinksAllowed"
                value={form.maxLinksAllowed}
                onChange={handleChange}
                className={`w-full rounded-xl border bg-surface px-3 py-2.5 text-sm font-medium text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                  errors.maxLinksAllowed ? "border-accent-red" : "border-border"
                }`}
              >
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? "Link" : "Links"}
                  </option>
                ))}
              </select>
            </div>

            {/* Link Type (DoFollow / NoFollow) */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-fg mb-2 flex items-center gap-1">
                <Link2 className="h-3.5 w-3.5 text-muted" />
                Link Rel Attribute
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-sm">
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, linkType: "DoFollow" }))}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-4 text-xs font-semibold transition ${
                    form.linkType === "DoFollow"
                      ? "border-primary bg-primary/10 text-primary shadow-xs"
                      : "border-border bg-surface text-muted hover:border-primary/40 hover:text-fg"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      form.linkType === "DoFollow" ? "bg-primary" : "border border-muted"
                    }`}
                  />
                  <span>DoFollow</span>
                </button>

                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, linkType: "NoFollow" }))}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-4 text-xs font-semibold transition ${
                    form.linkType === "NoFollow"
                      ? "border-primary bg-primary/10 text-primary shadow-xs"
                      : "border-border bg-surface text-muted hover:border-primary/40 hover:text-fg"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      form.linkType === "NoFollow" ? "bg-primary" : "border border-muted"
                    }`}
                  />
                  <span>NoFollow</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Verification Note Box */}
        <div className="rounded-xl border border-border bg-cream/60 p-4 text-xs text-muted flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            By submitting, your website will be assigned the status{" "}
            <span className="font-semibold text-fg">PENDING_VERIFICATION</span>. Once verified by our
            compliance team, your domain will appear in the public marketplace for buyers.
          </p>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            to={isEditMode ? "/publisher-dashboard/websites" : "/publisher-dashboard"}
            className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-fg hover:bg-cream transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-light active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin text-white" />}
            <span>
              {loading
                ? isEditMode
                  ? "Updating..."
                  : "Submitting..."
                : isEditMode
                ? "Save Changes"
                : "Submit Website for Review"}
            </span>
          </button>
        </div>
      </form>
      )}
    </div>
  );
};

export default AddWebsite;

