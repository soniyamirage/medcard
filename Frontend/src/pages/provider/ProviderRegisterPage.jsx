import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Building2,
  User,
  MapPin,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Heart,
  Mail,
  Phone,
  FileText,
  Briefcase,
  Navigation,
  VerifiedIcon,
  CreditCard,
  Star,
  Crown,
  Shield,
  Sparkles,
  Check,
  Lock,
} from "lucide-react";
import api, { DataService } from "../../utils/domain";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import SearchableDropdown from "../../components/common/SearchableDropdown";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import useLocationDetection from "../../hooks/useLocationDetection";
import { useDebouncedCallback } from "../../hooks/useDebounce";
import {
  checkProviderEmailExists,
  checkProviderPhoneExists,
} from "../../services/validationApi";

const steps = [
  { id: 1, name: "Facility", icon: Building2 },
  { id: 2, name: "Personal", icon: User },
  { id: 3, name: "Location", icon: MapPin },
  { id: 4, name: "Plan", icon: CreditCard },
  { id: 5, name: "Confirm", icon: CheckCircle },
];

const PLAN_ICONS = {
  BASIC: Shield,
  PROFESSIONAL: Star, 
  PREMIUM: Crown,
  DEFAULT: CreditCard,
};

const PLAN_COLORS = {
  BASIC: { bg: 'from-blue-500 to-blue-600', ring: 'ring-blue-400', badge: 'bg-blue-100 text-blue-700', check: 'text-blue-500' },
  PROFESSIONAL: { bg: 'from-primary-500 to-primary-600', ring: 'ring-primary-400', badge: 'bg-primary-100 text-primary-700', check: 'text-primary-500' },
  PREMIUM: { bg: 'from-amber-500 to-orange-600', ring: 'ring-amber-400', badge: 'bg-amber-100 text-amber-700', check: 'text-amber-500' },
  DEFAULT: { bg: 'from-gray-500 to-gray-600', ring: 'ring-gray-400', badge: 'bg-gray-100 text-gray-700', check: 'text-gray-500' },
};

// Helper function to get plan style by plan name or code
const getPlanStyle = (planIdentifier) => {
  const identifier = (planIdentifier || '').toUpperCase();
  if (identifier.includes('BASIC')) return 'BASIC';
  if (identifier.includes('PROFESSIONAL')) return 'PROFESSIONAL'; 
  if (identifier.includes('PREMIUM')) return 'PREMIUM';
  return 'DEFAULT';
};

const ProviderSignup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isAdminFlow =
    searchParams.get("source") === "admin" &&
    localStorage.getItem("user_role") === "admin";
  const requestedReturnTo = searchParams.get("returnTo") || "";
  const adminReturnPath = requestedReturnTo.startsWith("/admin/")
    ? requestedReturnTo
    : "/admin/providers";
  const successRedirectPath = isAdminFlow ? adminReturnPath : "/";
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [qualificationsLoading, setQualificationsLoading] = useState(false);
  const [qualificationsLoadError, setQualificationsLoadError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: "",
    text: "",
    isSuccess: true,
  });

  // Location detection hook
  const { isDetecting: isDetectingLocation, detectLocation: detectLocationHook } = useLocationDetection();

  const initialFormState = {
    provider_type_code: "",
    provider_cat_code: "",
    provider_subcat_code: "",
    provider_super_subcat_code: "",
    provider_firstname: "",
    provider_middlename: "",
    provider_lastname: "",
    facility_name: "",
    qualifications: "",
    registration_license_no: "",
    registration_authority: "",
    years_of_experience: "",
    email: "",
    password: "",
    confirm_password: "",
    mobile_no: "",
    address1: "",
    address2: "",
    landmark: "",
    country_code: "",
    state_code: "",
    district_code: "",
    city_code: "",
    latitude: "",
    longitude: "",
    other_district_name: "",
    other_city_name: "",
    gender: "",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});

  // Track the last values confirmed as duplicates to avoid redundant API calls
  const lastExistsEmailRef = useRef(null);
  const lastExistsMobileRef = useRef(null);
  const [providerPlans, setProviderPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [dropdowns, setDropdowns] = useState({
    countries: [],
    states: [],
    districts: [],
    cities: [],
    providerTypes: [],
    categories: [],
    subCategories: [],
    specialities: [],
    qualifications: [],
  });

  // Debounced email uniqueness check
  const checkEmailUniqueness = useDebouncedCallback(async (email) => {
    if (!email || email.trim().length === 0) {
      setErrors(prev => ({ ...prev, email: '' }));
      return;
    }

    // Skip API call if format is invalid
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return;

    // Already confirmed as duplicate — show error without another API call
    if (lastExistsEmailRef.current === email) {
      setErrors(prev => ({ ...prev, email: 'Email already exists' }));
      return;
    }

    try {
      const exists = await checkProviderEmailExists(email);
      if (exists) {
        lastExistsEmailRef.current = email;
        setErrors(prev => ({ ...prev, email: 'Email already exists' }));
      } else {
        setErrors(prev => ({ ...prev, email: '' }));
      }
    } catch (error) {
      console.error('Error checking email:', error);
    }
  }, 600);

  // Debounced phone uniqueness check
  const checkPhoneUniqueness = useDebouncedCallback(async (phone) => {
    if (!phone || phone.trim().length === 0) {
      setErrors(prev => ({ ...prev, mobile_no: '' }));
      return;
    }

    // Skip API call if format is invalid (need 10 digits)
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) return;

    // Already confirmed as duplicate — show error without another API call
    if (lastExistsMobileRef.current === phone) {
      setErrors(prev => ({ ...prev, mobile_no: 'Phone number already used' }));
      return;
    }

    try {
      const exists = await checkProviderPhoneExists(phone);
      if (exists) {
        lastExistsMobileRef.current = phone;
        setErrors(prev => ({ ...prev, mobile_no: 'Phone number already used' }));
      } else {
        setErrors(prev => ({ ...prev, mobile_no: '' }));
      }
    } catch (error) {
      console.error('Error checking phone:', error);
    }
  }, 600);

  // Trigger email check when email changes (checkEmailUniqueness is stable, so this
  // only fires when formData.email actually changes)
  useEffect(() => {
    if (formData.email && formData.email.trim().length > 0) {
      checkEmailUniqueness(formData.email);
    }
  }, [formData.email, checkEmailUniqueness]);

  // Trigger phone check when mobile_no changes
  useEffect(() => {
    if (formData.mobile_no && formData.mobile_no.trim().length > 0) {
      checkPhoneUniqueness(formData.mobile_no);
    }
  }, [formData.mobile_no, checkPhoneUniqueness]);

  useEffect(() => {
    const fetchInitialMasters = async () => {
      // Fetch qualifications independently with its own loading/error state
      setQualificationsLoading(true);
      setQualificationsLoadError("");
      api.get("provider_qualification/")
        .then((res) => {
          const data = res.data.results || res.data || [];
          setDropdowns((prev) => ({
            ...prev,
            qualifications: data.map((q) => ({
              value: q.qualification,
              label: q.qualification,
            })),
          }));
        })
        .catch(() => {
          setQualificationsLoadError("Failed to load qualifications. Please refresh.");
        })
        .finally(() => {
          setQualificationsLoading(false);
        });

      try {
        const [cRes, tRes, catRes, planRes] = await Promise.all([
          DataService.getAll("countries"),
          api.get(`provider_type/`),
          api.get(`provider_category_master/`),
          api.get(`provider_plan/`),
        ]);
        setDropdowns((prev) => ({
          ...prev,
          countries: cRes.data.results || cRes.data,
          providerTypes: tRes.data.results || tRes.data,
          categories: catRes.data.results || catRes.data,
        }));
        
        // Process provider plans
        const plansData = planRes.data.results || planRes.data || [];
        
        // Process and sort plans by sort_order
        const processedPlans = plansData
          .filter(plan => plan.status === 1) // Only active plans
          .map(plan => ({
            ...plan,
            features_list: (() => {
              try {
                if (plan.features) {
                  const parsed = JSON.parse(plan.features);
                  return Array.isArray(parsed) ? parsed : [];
                }
                return [];
              } catch (e) {
                return plan.features ? [plan.features] : [];
              }
            })(),
          }))
          .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        
        setProviderPlans(processedPlans);
      } catch (err) {
        console.error("Error fetching initial data:", err);
        setProviderPlans([]); // Set empty array on error
      }
    };
    fetchInitialMasters();
  }, []);

  useEffect(() => {
    if (formData.country_code) fetchStates(formData.country_code);
  }, [formData.country_code]);
  useEffect(() => {
    if (formData.state_code) fetchDistricts(formData.state_code);
  }, [formData.state_code]);
  useEffect(() => {
    if (formData.district_code && formData.district_code !== "OTHER")
      fetchCities(formData.district_code);
  }, [formData.district_code]);

  const fetchStates = async (code) => {
    const res = await DataService.getAll("states", { country_code: code });
    setDropdowns((prev) => ({ ...prev, states: res.data.results || res.data }));
  };
  const fetchDistricts = async (code) => {
    const res = await DataService.getAll("districts", { state_code: code });
    setDropdowns((prev) => ({
      ...prev,
      districts: res.data.results || res.data,
    }));
  };
  const fetchCities = async (code) => {
    const res = await DataService.getAll("cities", { district_code: code });
    setDropdowns((prev) => ({ ...prev, cities: res.data.results || res.data }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear duplicate-tracking cache so the next debounced check makes a fresh API call
    if (name === 'email') lastExistsEmailRef.current = null;
    if (name === 'mobile_no') lastExistsMobileRef.current = null;

    // Always clear the inline error immediately when the user edits the field
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleCategoryChange = async (e) => {
    const code = e.target.value;
    setFormData((prev) => ({
      ...prev,
      provider_cat_code: code,
      provider_subcat_code: "",
      provider_super_subcat_code: "",
    }));
    try {
      const res = await api.get(
        `provider_subcategory/?provider_cat_code=${code}`,
      );
      setDropdowns((prev) => ({
        ...prev,
        subCategories: res.data.results || res.data,
        specialities: [],
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubCategoryChange = async (e) => {
    const code = e.target.value;
    setFormData((prev) => ({
      ...prev,
      provider_subcat_code: code,
      provider_super_subcat_code: "",
    }));
    try {
      const res = await api.get(
        `provider_super_subcategory/?provider_subcat_code=${code}`,
      );
      setDropdowns((prev) => ({
        ...prev,
        specialities: res.data.results || res.data,
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const isValidEmail = (email) => {
    if (!email) return false;
    // simple, practical email regex
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidMobile = (m) => {
    if (!m) return false;
    const digits = String(m).replace(/\D/g, "");
    // require exactly 10 digits (local mobile)
    return /^\d{10}$/.test(digits);
  };

  const isPositiveNumber = (v) => {
    if (v === "" || v === null || v === undefined) return false;
    const n = Number(v);
    return !Number.isNaN(n) && n > 0;
  };

  const validateStep = (step) => {
    if (step === 1) {
      const requiresSpeciality = dropdowns.specialities.length > 0;
      return (
        formData.facility_name &&
        formData.provider_type_code &&
        formData.provider_cat_code &&
        formData.provider_subcat_code &&
        (!requiresSpeciality || formData.provider_super_subcat_code) &&
        formData.registration_license_no &&
        formData.registration_authority &&
        isPositiveNumber(formData.years_of_experience)
      );
    }
    if (step === 2) {
      const isPasswordValid = formData.password && 
                             formData.password.length >= 8 &&
                             /[A-Z]/.test(formData.password) &&
                             /[a-z]/.test(formData.password) &&
                             /\d/.test(formData.password);
      const isConfirmPasswordValid = formData.confirm_password === formData.password;
      
      return (
        formData.provider_firstname &&
        formData.provider_middlename &&
        formData.provider_lastname &&
        formData.gender !== "" &&
        isValidEmail(formData.email) &&
        isValidMobile(formData.mobile_no) &&
        formData.qualifications &&
        isPasswordValid &&
        isConfirmPasswordValid
      );
    }
    if (step === 3)
      return (
        formData.country_code &&
        formData.state_code &&
        formData.district_code &&
        (formData.district_code !== "OTHER" || formData.other_district_name) &&
        formData.city_code &&
        (formData.city_code !== "OTHER" || formData.other_city_name) &&
        formData.address1 &&
        formData.address2 &&
        formData.landmark
      );
    if (step === 4)
      return !!selectedPlan; // Plan selection is mandatory
    return true;
  };

  const validateField = (name, value) => {
    const v = value === undefined ? formData[name] : value;
    switch (name) {
      case "facility_name":
        return v ? "" : "Enter facility name";
      case "provider_type_code":
        return v ? "" : "Select provider type";
      case "provider_cat_code":
        return v ? "" : "Select provider category";
      case "provider_subcat_code":
        return v ? "" : "Select sub-category";
      case "provider_super_subcat_code":
        return v ? "" : "Select speciality";
      case "registration_license_no":
        return v ? "" : "Enter license number";
      case "registration_authority":
        return v ? "" : "Enter registration authority";
      case "years_of_experience":
        if (v === "" || v === null || v === undefined) return "Enter years of experience";
        return isPositiveNumber(v) ? "" : "Enter a positive number";
      case "provider_firstname":
        return v ? "" : "Enter first name";
      case "provider_middlename":
        return v ? "" : "Enter middle name";
      case "provider_lastname":
        return v ? "" : "Enter last name";
      case "gender":
        return v !== "" ? "" : "Select gender";
      case "qualifications":
        return v ? "" : "Enter qualifications";
      case "email":
        if (!v) return "Enter email address";
        return isValidEmail(v) ? "" : "Enter a valid email address";
      case "mobile_no":
        if (!v) return "Enter mobile number";
        return isValidMobile(v) ? "" : "Enter a valid 10-digit phone number";
      case "password":
        if (!v) return "Password is required";
        if (v.length < 8) return "Password must be at least 8 characters";
        if (!/[A-Z]/.test(v)) return "Password must contain at least one uppercase letter";
        if (!/[a-z]/.test(v)) return "Password must contain at least one lowercase letter";
        if (!/\d/.test(v)) return "Password must contain at least one number";
        return "";
      case "confirm_password":
        if (!v) return "Please confirm your password";
        return v === formData.password ? "" : "Passwords do not match";
      case "address1":
        return v ? "" : "Enter address line 1";
      case "address2":
        return v ? "" : "Enter address line 2";
      case "landmark":
        return v ? "" : "Enter landmark";
      case "country_code":
        return v ? "" : "Select country";
      case "state_code":
        return v ? "" : "Select state";
      case "district_code":
        return v ? "" : "Select district";
      case "city_code":
        return v ? "" : "Select city";
      case "other_district_name":
        return v ? "" : "Enter district name";
      case "other_city_name":
        return v ? "" : "Enter city name";
      default:
        return "";
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const err = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const validateAll = () => {
    // Password validation logic
    const isPasswordValid = formData.password && 
                           formData.password.length >= 8 &&
                           /[A-Z]/.test(formData.password) &&
                           /[a-z]/.test(formData.password) &&
                           /\d/.test(formData.password);
    const isConfirmPasswordValid = formData.confirm_password === formData.password;
    const requiresSpeciality = dropdowns.specialities.length > 0;
    
    // Validate all steps together before allowing final submit
    return (
      // Step 1
      formData.facility_name &&
      formData.provider_type_code &&
      formData.provider_cat_code &&
      formData.provider_subcat_code &&
      (!requiresSpeciality || formData.provider_super_subcat_code) &&
      formData.registration_license_no &&
      formData.registration_authority &&
      isPositiveNumber(formData.years_of_experience) &&
      // Step 2
      formData.provider_firstname &&
      formData.provider_middlename &&
      formData.provider_lastname &&
      formData.gender !== "" &&
      isValidEmail(formData.email) &&
      isValidMobile(formData.mobile_no) &&
      formData.qualifications &&
      isPasswordValid &&
      isConfirmPasswordValid &&
      // Step 3
      formData.country_code &&
      formData.state_code &&
      formData.district_code &&
      (formData.district_code !== "OTHER" || formData.other_district_name) &&
      formData.city_code &&
      (formData.city_code !== "OTHER" || formData.other_city_name) &&
      formData.address1 &&
      formData.address2 &&
      formData.landmark &&
      // Step 4 - Plan (mandatory)
      !!selectedPlan
    );
  };

  const handleNext = () => {
    if (validateStep(currentStep)) setCurrentStep((prev) => prev + 1);
  };
  const handleBack = () => setCurrentStep((prev) => prev - 1);

  const handleSubmit = async () => {
    if (!validateAll()) {
      setModalContent({
        title: "Invalid Data",
        text: "Please complete all required fields with valid values before submitting.",
        isSuccess: false,
      });
      setShowModal(true);
      return;
    }
    setLoading(true);
    try {
      let finalPayload = { ...formData };
      if (formData.district_code === "OTHER")
        finalPayload.district_code = formData.other_district_name;
      if (formData.city_code === "OTHER")
        finalPayload.city_code = formData.other_city_name;
      const { other_district_name, other_city_name, ...apiData } = finalPayload;
      
      // Include the selected plan code
      apiData.provider_plan_code = selectedPlan?.plan_code || '';
      
      // Convert gender to integer for storage
      apiData.gender = apiData.gender !== "" ? parseInt(apiData.gender) : null;
      
      console.log("Submitting provider data:", apiData);
      const res = await api.post(`providers/create/`, apiData);
      const newCode = res.data.provider_code || res.data.id;
      setModalContent({
        title: isAdminFlow ? "Provider Created" : "Registration Submitted!",
        text: isAdminFlow
          ? `Provider ${newCode} was created successfully using the shared registration flow. The record is now stored in the Providers table and follows the standard verification lifecycle.`
          : `Your Provider ID is ${newCode}. Your registration is pending admin verification. You will receive an email once approved.`,
        isSuccess: true,
      });
      setShowModal(true);
    } catch (err) {
      console.error("Registration error:", err);
      let errorMessage = "Please check your details and try again.";
      let hasFieldErrors = false;
      const newErrors = { ...errors };
      
      if (err.response?.data?.details) {
        // Handle validation errors from backend
        const details = err.response.data.details;
        
        // Map backend field names to form field names and set inline errors
        if (details.email) {
          newErrors.email = Array.isArray(details.email) 
            ? details.email[0] 
            : details.email;
          hasFieldErrors = true;
        }
        if (details.mobile_no) {
          newErrors.mobile_no = Array.isArray(details.mobile_no) 
            ? details.mobile_no[0] 
            : details.mobile_no;
          hasFieldErrors = true;
        }
        if (details.phone_number) {
          newErrors.mobile_no = Array.isArray(details.phone_number) 
            ? details.phone_number[0] 
            : details.phone_number;
          hasFieldErrors = true;
        }
        if (details.password) {
          newErrors.password = Array.isArray(details.password) 
            ? details.password[0] 
            : details.password;
          hasFieldErrors = true;
        }
        
        // Update errors state for inline display
        setErrors(newErrors);
        
        // Only show modal if there are non-field validation errors
        if (!hasFieldErrors) {
          const fieldErrors = Object.entries(details).map(([field, errors]) => 
            `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
          ).join('\n');
          errorMessage = fieldErrors;
          setModalContent({
            title: "Registration Failed",
            text: errorMessage,
            isSuccess: false,
          });
          setShowModal(true);
        }
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
        setModalContent({
          title: "Registration Failed",
          text: errorMessage,
          isSuccess: false,
        });
        setShowModal(true);
      } else if (err.message) {
        errorMessage = err.message;
        setModalContent({
          title: "Registration Failed",
          text: errorMessage,
          isSuccess: false,
        });
        setShowModal(true);
      } else {
        setModalContent({
          title: "Registration Failed",
          text: errorMessage,
          isSuccess: false,
        });
        setShowModal(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const findLocationCodeByName = (items, name, codeField) => {
    if (!items || !name) return "";
    const item = items.find((i) =>
      i[codeField.replace("_code", "_name")]?.toLowerCase() === name.toLowerCase()
    );
    return item ? item[codeField] : "";
  };

  // Location detection function using the new hook
  const getCurrentLocation = async () => {
    await detectLocationHook(
      async (locationData) => {
        // Success callback - populate form fields with detected location
        console.log('Location detected successfully for provider:', locationData);
        
        const updatedFormData = {
          address1: locationData.address1 || '',
          address2: locationData.address2 || '',
          landmark: locationData.landmark || '',
          latitude: locationData.latitude?.toString() || '',
          longitude: locationData.longitude?.toString() || '',
        };

        // Try to match with existing dropdown data or fetch new data if needed
        let finalStates = dropdowns.states;
        let finalDistricts = dropdowns.districts;  
        let finalCities = dropdowns.cities;
        
        // Match country
        if (locationData.country_name) {
          const matchedCountry = findLocationCodeByName(
            dropdowns.countries,
            locationData.country_name,
            "country_code"
          );
          
          if (matchedCountry) {
            updatedFormData.country_code = matchedCountry;
            
            // Fetch states for this country
            try {
              const stateRes = await DataService.getAll("states", {
                country_code: matchedCountry,
              });
              finalStates = stateRes.data.results || stateRes.data;
              
              // Match state
              if (locationData.state_name) {
                const matchedState = findLocationCodeByName(finalStates, locationData.state_name, "state_code");
                if (matchedState) {
                  updatedFormData.state_code = matchedState;
                  
                  // Fetch districts for this state
                  try {
                    const districtRes = await DataService.getAll("districts", {
                      state_code: matchedState,
                    });
                    finalDistricts = districtRes.data.results || districtRes.data;
                    
                    // Match district
                    if (locationData.district_name) {
                      const matchedDistrict = findLocationCodeByName(finalDistricts, locationData.district_name, "district_code");
                      if (matchedDistrict) {
                        updatedFormData.district_code = matchedDistrict;
                        
                        // Fetch cities for this district
                        try {
                          const cityRes = await DataService.getAll("cities", {
                            district_code: matchedDistrict,
                          });
                          finalCities = cityRes.data.results || cityRes.data;
                          
                          // Match city
                          if (locationData.city_name) {
                            const matchedCity = findLocationCodeByName(finalCities, locationData.city_name, "city_code");
                            if (matchedCity) {
                              updatedFormData.city_code = matchedCity;
                            } else if (locationData.city_name) {
                              updatedFormData.city_code = "OTHER";
                              updatedFormData.other_city_name = locationData.city_name;
                            }
                          }
                        } catch (error) {
                          console.error("Failed to fetch cities:", error);
                        }
                      } else if (locationData.district_name) {
                        updatedFormData.district_code = "OTHER";
                        updatedFormData.other_district_name = locationData.district_name;
                      }
                    }
                  } catch (error) {
                    console.error("Failed to fetch districts:", error);
                  }
                }
              }
            } catch (error) {
              console.error("Failed to fetch states:", error);
            }
          }
        }
        
        // Update dropdowns and form data
        setDropdowns((prev) => ({
          ...prev,
          states: finalStates,
          districts: finalDistricts,
          cities: finalCities,
        }));

        setFormData((prev) => ({
          ...prev,
          ...updatedFormData,
        }));
      },
      (errorData) => {
        // Error callback - show error modal
        console.error('Location detection failed for provider:', errorData);

        if (errorData?.coordinates?.latitude != null && errorData?.coordinates?.longitude != null) {
          setFormData((prev) => ({
            ...prev,
            latitude: errorData.coordinates.latitude.toString(),
            longitude: errorData.coordinates.longitude.toString(),
          }));
        }

        setModalContent(errorData);
        setShowModal(true);
      }
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50">
      <div className="max-w-[1100px] mx-auto px-3 sm:px-4 pt-3 pb-4">
        {/* Page heading */}
        <div className="text-center mb-2">
          <h1 className="text-3xl font-extrabold text-secondary-900">Provider Registration</h1>
          <p className="text-xl text-secondary-500 mt-0.5">
            {isAdminFlow
              ? <><span className="text-primary-600 font-semibold">Admin</span> — creating provider via standard signup flow</>
              : <>Join <span className="text-primary-600 font-semibold">Medcard</span> and grow your healthcare practice</>}
          </p>
        </div>

        {/* Compact step progress */}
        <div className="flex items-center justify-center mb-3">
          {steps.map((step, i) => {
            const StepIcon = step.icon;
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;
            return (
              <React.Fragment key={step.id}>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 flex-shrink-0 ${
                      isCompleted
                        ? "bg-primary-600 border-primary-600 text-white"
                        : isActive
                        ? "bg-white border-primary-600 text-primary-600 shadow-sm"
                        : "bg-white border-slate-300 text-slate-400"
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-3.5 h-3.5" /> : <StepIcon className="w-3.5 h-3.5" />}
                  </div>
                  <span
                    className={`text-xs font-medium hidden sm:block transition-colors ${
                      isActive ? "text-primary-600" : isCompleted ? "text-primary-500" : "text-slate-400"
                    }`}
                  >
                    {step.name}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="mx-3 flex-1 max-w-[72px] h-0.5 rounded-full overflow-hidden bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        currentStep > step.id ? "w-full bg-primary-500" : "w-0"
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <Card className="overflow-hidden border border-slate-200 shadow-md bg-white">
          <div className="p-4 md:p-5">
            {currentStep === 1 && (
              <div>
                <div className="flex items-center gap-2.5 mb-3 pb-2 border-b border-slate-100">
                  <div className="p-1.5 bg-primary-50 rounded-lg">
                    <Building2 className="w-4 h-4 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-secondary-900">Facility Information</h3>
                    <p className="text-sm text-secondary-500">Tell us about your facility and professional credentials.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    label="Facility/Hospital Name"
                    name="facility_name"
                    value={formData.facility_name}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    error={errors.facility_name}
                    required
                  />
                  <SearchableDropdown
                    label="Provider Type"
                    name="provider_type_code"
                    value={formData.provider_type_code}
                    onChange={(val) => {
                      setFormData((prev) => ({ ...prev, provider_type_code: val }));
                      setErrors((p) => ({ ...p, provider_type_code: validateField("provider_type_code", val) }));
                    }}
                    options={dropdowns.providerTypes.map((t) => ({ value: t.provider_type_code, label: t.provider_type_name }))}
                    placeholder="Select Type"
                    error={errors.provider_type_code}
                    required
                  />
                  <SearchableDropdown
                    label="Category"
                    name="provider_cat_code"
                    value={formData.provider_cat_code}
                    onChange={async (val) => {
                      await handleCategoryChange({ target: { value: val } });
                      setErrors((p) => ({ ...p, provider_cat_code: validateField("provider_cat_code", val) }));
                    }}
                    options={dropdowns.categories.map((c) => ({ value: c.provider_cat_code, label: c.provider_cat_name }))}
                    placeholder="Select Category"
                    error={errors.provider_cat_code}
                    required
                  />
                  <SearchableDropdown
                    label="Sub Category"
                    name="provider_subcat_code"
                    value={formData.provider_subcat_code}
                    onChange={(val) => {
                      handleSubCategoryChange({ target: { value: val } });
                      setErrors((p) => ({ ...p, provider_subcat_code: validateField("provider_subcat_code", val) }));
                    }}
                    options={dropdowns.subCategories.map((s) => ({ value: s.provider_subcat_code, label: s.provider_subcat_name }))}
                    placeholder="Select Sub-Category"
                    error={errors.provider_subcat_code}
                    required
                    disabled={!formData.provider_cat_code}
                  />
                  <Input
                    label="License Number"
                    name="registration_license_no"
                    value={formData.registration_license_no}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, registration_license_no: validateField("registration_license_no", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.registration_license_no}
                    required
                  />
                  <Input
                    label="Registration Authority"
                    name="registration_authority"
                    value={formData.registration_authority}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, registration_authority: validateField("registration_authority", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.registration_authority}
                    required
                    placeholder="Medical Council, Nursing Council, etc."
                  />
                  <Input
                    label="Experience (Years)"
                    type="number"
                    min="0"
                    step="1"
                    name="years_of_experience"
                    value={formData.years_of_experience}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, years_of_experience: validateField("years_of_experience", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.years_of_experience}
                    required
                  />
                </div>
                {dropdowns.specialities.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                      Speciality <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="provider_super_subcat_code"
                      value={formData.provider_super_subcat_code}
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, provider_super_subcat_code: validateField("provider_super_subcat_code", e.target.value) }));
                      }}
                      onBlur={handleBlur}
                      required
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:outline-none transition-all duration-200 appearance-none cursor-pointer bg-white hover:border-primary-400 border-secondary-300 focus:border-primary-500 focus:ring-primary-500"
                    >
                      <option value="">Select Speciality</option>
                      {dropdowns.specialities.map((sp) => (
                        <option
                          key={sp.provider_super_subcat_code}
                          value={sp.provider_super_subcat_code}
                        >
                          {sp.provider_super_subcat_name}
                        </option>
                      ))}
                    </select>
                    {errors.provider_super_subcat_code && (
                      <p className="text-xs text-error-600 flex items-center gap-1 mt-0.5"><span>{errors.provider_super_subcat_code}</span></p>
                    )}
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <div className="flex items-center gap-2.5 mb-3 pb-2 border-b border-slate-100">
                  <div className="p-1.5 bg-primary-50 rounded-lg">
                    <User className="w-4 h-4 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-secondary-900">Personal Information</h3>
                    <p className="text-sm text-secondary-500">Tell us about the primary contact person and set your login credentials.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    label="First Name"
                    name="provider_firstname"
                    value={formData.provider_firstname}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, provider_firstname: validateField("provider_firstname", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.provider_firstname}
                    required
                  />
                  <Input
                    label="Middle Name"
                    name="provider_middlename"
                    value={formData.provider_middlename}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, provider_middlename: validateField("provider_middlename", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.provider_middlename}
                    required
                  />
                  <Input
                    label="Last Name"
                    name="provider_lastname"
                    value={formData.provider_lastname}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, provider_lastname: validateField("provider_lastname", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.provider_lastname}
                    required
                  />
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, gender: validateField("gender", e.target.value) }));
                      }}
                      onBlur={handleBlur}
                      required
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:outline-none transition-all duration-200 appearance-none cursor-pointer bg-white hover:border-primary-400 border-secondary-300 focus:border-primary-500 focus:ring-primary-500"
                    >
                      <option value="">Select Gender</option>
                      <option value="0">Male</option>
                      <option value="1">Female</option>
                      <option value="2">Other</option>
                    </select>
                    {errors.gender && (
                      <p className="text-xs text-error-600 flex items-center gap-1 mt-0.5"><span>{errors.gender}</span></p>
                    )}
                  </div>
                  <Input
                    label="Email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, email: validateField("email", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    icon={<Mail className="w-4 h-4" />}
                    required
                    error={errors.email}
                  />
                  <Input
                    label="Mobile"
                    type="tel"
                    name="mobile_no"
                    value={formData.mobile_no}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, mobile_no: validateField("mobile_no", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    icon={<Phone className="w-4 h-4" />}
                    required
                    error={errors.mobile_no}
                  />
                  <Input
                    label="Password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, password: validateField("password", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    icon={<Lock className="w-4 h-4" />}
                    required
                    error={errors.password}
                    placeholder="Minimum 8 characters with uppercase, lowercase & number"
                  />
                  <Input
                    label="Confirm Password"
                    type="password"
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, confirm_password: validateField("confirm_password", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    icon={<Lock className="w-4 h-4" />}
                    required
                    error={errors.confirm_password}
                    placeholder="Re-enter your password"
                  />
                  <div className="md:col-span-2">
                    <SearchableDropdown
                      label="Qualifications"
                      name="qualifications"
                      value={formData.qualifications}
                      onChange={(selectedId) => {
                        setFormData((prev) => ({ ...prev, qualifications: selectedId }));
                        setErrors((p) => ({
                          ...p,
                          qualifications: validateField("qualifications", selectedId),
                        }));
                      }}
                      options={dropdowns.qualifications}
                      placeholder="Select qualification (e.g. MBBS, MD, BDS)"
                      error={errors.qualifications}
                      required
                      loading={qualificationsLoading}
                      loadError={qualificationsLoadError}
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-primary-50 rounded-lg">
                      <MapPin className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold text-secondary-900">Address & Location</h3>
                      <p className="text-sm text-secondary-500">Help us know where your facility is located.</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={getCurrentLocation}
                    disabled={isDetectingLocation}
                    className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 flex-shrink-0"
                  >
                    {isDetectingLocation ? (
                      <>
                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-blue-600 mr-1.5" />
                        Detecting...
                      </>
                    ) : (
                      <>
                        <MapPin className="w-3.5 h-3.5 mr-1.5" />
                        Detect Location
                      </>
                    )}
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <Input
                      label="Address Line 1"
                      name="address1"
                      value={formData.address1}
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, address1: validateField("address1", e.target.value) }));
                      }}
                      onBlur={handleBlur}
                      error={errors.address1}
                      placeholder="Street address, P.O. box, etc."
                      required
                    />
                  </div>
                  <Input
                    label="Address Line 2"
                    name="address2"
                    value={formData.address2}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, address2: validateField("address2", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.address2}
                    placeholder="Apartment, suite, etc."
                    required
                  />
                  <Input
                    label="Landmark"
                    name="landmark"
                    value={formData.landmark}
                    onChange={(e) => {
                      handleInputChange(e);
                      setErrors((p) => ({ ...p, landmark: validateField("landmark", e.target.value) }));
                    }}
                    onBlur={handleBlur}
                    error={errors.landmark}
                    placeholder="Near X Hospital, etc."
                    required
                  />
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">Country *</label>
                    <select
                      name="country_code"
                      value={formData.country_code}
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, country_code: validateField("country_code", e.target.value) }));
                      }}
                      required
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:outline-none transition-all duration-200 appearance-none cursor-pointer bg-white hover:border-primary-400 border-secondary-300 focus:border-primary-500 focus:ring-primary-500"
                    >
                      <option value="">Select Country</option>
                      {dropdowns.countries.map((c) => (
                        <option key={c.country_code} value={c.country_code}>
                          {c.country_name}
                        </option>
                      ))}
                    </select>
                    {errors.country_code && (
                      <p className="text-xs text-error-600 flex items-center gap-1 mt-0.5"><span>{errors.country_code}</span></p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">State *</label>
                    <select
                      name="state_code"
                      value={formData.state_code}
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, state_code: validateField("state_code", e.target.value) }));
                      }}
                      required
                      disabled={!formData.country_code}
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:outline-none transition-all duration-200 appearance-none cursor-pointer bg-white hover:border-primary-400 disabled:bg-secondary-100 disabled:cursor-not-allowed border-secondary-300 focus:border-primary-500 focus:ring-primary-500"
                    >
                      <option value="">{!formData.country_code ? "Select country first" : "Select State"}</option>
                      {dropdowns.states.map((s) => (
                        <option key={s.state_code} value={s.state_code}>
                          {s.state_name}
                        </option>
                      ))}
                    </select>
                    {errors.state_code && (
                      <p className="text-xs text-error-600 flex items-center gap-1 mt-0.5"><span>{errors.state_code}</span></p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">District *</label>
                    <select
                      name="district_code"
                      value={formData.district_code}
                      required
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, district_code: validateField("district_code", e.target.value) }));
                      }}
                      disabled={!formData.state_code}
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:outline-none transition-all duration-200 appearance-none cursor-pointer bg-white hover:border-primary-400 disabled:bg-secondary-100 disabled:cursor-not-allowed border-secondary-300 focus:border-primary-500 focus:ring-primary-500"
                    >
                      <option value="">{!formData.state_code ? "Select state first" : "Select District"}</option>
                      {dropdowns.districts.map((d) => (
                        <option key={d.district_code} value={d.district_code}>
                          {d.district_name}
                        </option>
                      ))}
                      <option value="OTHER">--- OTHER ---</option>
                    </select>
                    {errors.district_code && (
                      <p className="text-xs text-error-600 flex items-center gap-1 mt-0.5"><span>{errors.district_code}</span></p>
                    )}
                  </div>
                  {formData.district_code === "OTHER" && (
                    <Input
                      label="District Name"
                      name="other_district_name"
                      value={formData.other_district_name}
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, other_district_name: validateField("other_district_name", e.target.value) }));
                      }}
                      onBlur={handleBlur}
                      error={errors.other_district_name}
                      required
                    />
                  )}
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">City *</label>
                    <select
                      name="city_code"
                      value={formData.city_code}
                      required
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, city_code: validateField("city_code", e.target.value) }));
                      }}
                      disabled={!formData.district_code || formData.district_code === "OTHER"}
                      className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:outline-none transition-all duration-200 appearance-none cursor-pointer bg-white hover:border-primary-400 disabled:bg-secondary-100 disabled:cursor-not-allowed border-secondary-300 focus:border-primary-500 focus:ring-primary-500"
                    >
                      <option value="">{!formData.district_code ? "Select district first" : "Select City"}</option>
                      {dropdowns.cities.map((ct) => (
                        <option key={ct.city_code} value={ct.city_code}>
                          {ct.city_name}
                        </option>
                      ))}
                      <option value="OTHER">--- OTHER ---</option>
                    </select>
                    {errors.city_code && (
                      <p className="text-xs text-error-600 flex items-center gap-1 mt-0.5"><span>{errors.city_code}</span></p>
                    )}
                  </div>
                  {formData.city_code === "OTHER" && (
                    <Input
                      label="City Name"
                      name="other_city_name"
                      value={formData.other_city_name}
                      onChange={(e) => {
                        handleInputChange(e);
                        setErrors((p) => ({ ...p, other_city_name: validateField("other_city_name", e.target.value) }));
                      }}
                      onBlur={handleBlur}
                      error={errors.other_city_name}
                      required
                    />
                  )}
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div>
                <div className="flex items-center gap-2.5 mb-3 pb-2 border-b border-slate-100">
                  <div className="p-1.5 bg-primary-50 rounded-lg">
                    <CreditCard className="w-4 h-4 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-secondary-900">Choose Your Plan</h3>
                    <p className="text-sm text-secondary-500">All plans include a <strong className="text-primary-600">free trial period</strong> from your registration date.</p>
                  </div>
                </div>

                {providerPlans.length === 0 ? (
                  <div className="text-center py-12">
                    <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No Plans Available</h4>
                    <p className="text-gray-500">Provider plans are currently being set up. Please try again later or contact support.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {providerPlans.map((plan, index) => {
                    const isSelected = selectedPlan?.plan_code === plan.plan_code;
                    const isPopular = plan.highlight && plan.highlight.toLowerCase().includes('popular');
                    const features = plan.features_list || [];
                    const planStyle = getPlanStyle(plan.plan_name || plan.plan_code);
                    const PlanIcon = PLAN_ICONS[planStyle] || PLAN_ICONS.DEFAULT;

                    return (
                      <div key={plan.plan_code} className="relative">
                        {/* Popular Badge */}
                        {isPopular && (
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-primary-500 text-white text-xs font-medium px-4 py-1 rounded-full">
                              {plan.highlight}
                            </div>
                          </div>
                        )}

                        <div
                          onClick={() => setSelectedPlan(plan)}
                          className={`relative bg-white rounded-xl cursor-pointer transition-all duration-300 overflow-hidden ${
                            isSelected
                              ? 'border-2 border-primary-500 shadow-xl ring-2 ring-primary-100'
                              : 'border border-gray-200 hover:border-primary-300 hover:shadow-lg'
                          }`}
                        >
                          {/* Header */}
                          <div className="p-6 text-center border-b border-gray-100">
                            <div className="flex justify-center mb-3">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-r flex items-center justify-center">
                                <PlanIcon className="w-6 h-6 text-white" />
                              </div>
                            </div>
                            
                            <h4 className="text-lg font-bold text-gray-900 mb-2">
                              {plan.plan_name}
                            </h4>
                            
                            {plan.plan_description && (
                              <p className="text-sm text-gray-600 mb-3">
                                {plan.plan_description}
                              </p>
                            )}
                            
                            <div className="mb-3">
                              <span className="text-3xl font-bold text-gray-900">
                                ₹{Math.round(Number(plan.monthly_price) || Number(plan.annual_price) / 12)}
                              </span>
                              <span className="text-gray-500">/month</span>
                            </div>

                            {/* Free Trial Badge */}
                            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700 border border-primary-200">
                              <Sparkles className="w-3 h-3 mr-1" />
                              Free for {plan.free_trial_months || 12} {(plan.free_trial_months || 12) === 1 ? 'Month' : 'Months'}
                            </div>
                          </div>

                          {/* Features */}
                          <div className="p-6">
                            <ul className="space-y-3">
                              {features.slice(0, 6).map((feature, idx) => (
                                <li key={idx} className="flex items-center text-sm">
                                  <Check className="w-4 h-4 text-primary-500 mr-3 flex-shrink-0" />
                                  <span className="text-gray-700">{feature}</span>
                                </li>
                              ))}
                              {features.length > 6 && (
                                <li className="text-sm text-gray-500 italic">
                                  +{features.length - 6} more features
                                </li>
                              )}
                              {features.length === 0 && (
                                <li className="text-sm text-gray-500 italic">
                                  Plan details available after selection
                                </li>
                              )}
                            </ul>
                          </div>

                          {/* Button */}
                          <div className="p-6 pt-0">
                            <button
                              type="button"
                              className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                                isSelected
                                  ? 'bg-primary-600 text-white'
                                  : isPopular
                                  ? 'bg-primary-500 text-white hover:bg-primary-600'
                                  : 'border-2 border-primary-500 text-primary-600 hover:bg-primary-50'
                              }`}
                            >
                              {isSelected ? '✓ Selected' : 'Select Plan'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                )}

                {!selectedPlan && errors.provider_plan && (
                  <p className="text-center text-sm text-red-500 mt-4">{errors.provider_plan}</p>
                )}
              </div>
            )}

            {currentStep === 5 && (
              <div>
                <div className="flex items-center gap-2.5 mb-3 pb-2 border-b border-slate-100">
                  <div className="p-1.5 bg-primary-50 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-secondary-900">Registration Summary</h3>
                    <p className="text-sm text-secondary-500">Review your information before completing registration.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="text-xs font-bold text-secondary-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      Facility Details
                    </h4>
                    <dl className="space-y-2">
                      {[
                        ["Facility", formData.facility_name],
                        ["Provider", `${formData.provider_firstname} ${formData.provider_lastname}`.trim()],
                        ["Email", formData.email],
                        ["Mobile", formData.mobile_no],
                        ["License", formData.registration_license_no],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between text-sm gap-2">
                          <dt className="text-secondary-500 flex-shrink-0">{label}</dt>
                          <dd className="font-medium text-secondary-900 text-right truncate" title={String(value)}>{value || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="space-y-3">
                    {selectedPlan && (
                      <div className="p-4 bg-primary-50 rounded-xl border-2 border-primary-200 relative overflow-hidden">
                        <div className="absolute top-0 right-0 py-1 px-3 bg-primary-600 text-white text-[10px] uppercase font-bold rounded-bl-lg">
                          Selected
                        </div>
                        <h4 className="text-xs font-bold text-secondary-700 uppercase tracking-wider mb-2 flex items-center gap-1.5 pr-16">
                          <CreditCard className="w-3.5 h-3.5" />
                          Selected Plan
                        </h4>
                        <p className="text-base font-bold text-secondary-900">{selectedPlan.plan_name}</p>
                        <p className="text-2xl font-black text-primary-600 mt-1">
                          ₹{Number(selectedPlan.annual_price).toLocaleString()}
                          <span className="text-sm font-medium text-secondary-500">/year</span>
                        </p>
                        <p className="text-xs text-primary-700 flex items-center gap-1.5 mt-2">
                          <Sparkles className="w-3.5 h-3.5" />
                          Free for {selectedPlan.free_trial_months || 12} {(selectedPlan.free_trial_months || 12) === 1 ? 'Month' : 'Months'}
                        </p>
                      </div>
                    )}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <h4 className="text-xs font-bold text-secondary-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        Location
                      </h4>
                      <dl className="space-y-2">
                        {[
                          ["Address", formData.address1],
                          ["City", formData.city_code === "OTHER" ? formData.other_city_name : formData.city_code],
                          ["District", formData.district_code === "OTHER" ? formData.other_district_name : formData.district_code],
                        ].map(([label, value]) => (
                          <div key={label} className="flex justify-between text-sm gap-2">
                            <dt className="text-secondary-500 flex-shrink-0">{label}</dt>
                            <dd className="font-medium text-secondary-900 text-right truncate" title={String(value)}>{value || "—"}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 px-4 md:px-5 py-2.5 flex justify-between items-center border-t border-slate-100">
            <Button
              variant="ghost"
              size="md"
              onClick={handleBack}
              disabled={currentStep === 1 || loading}
              className={`${currentStep === 1 ? "invisible" : ""} text-secondary-600 hover:text-secondary-800`}
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back
            </Button>
            <div>
              {currentStep < 5 ? (
                  <Button
                    size="md"
                    className="px-6 shadow-sm"
                    onClick={() => {
                      // validate fields in this step and show errors
                      const fieldsByStep = {
                        1: [
                          "facility_name",
                          "provider_type_code",
                          "provider_cat_code",
                          "provider_subcat_code",
                          "registration_license_no",
                          "registration_authority",
                          "years_of_experience",
                        ],
                        2: [
                          "provider_firstname",
                          "provider_middlename",
                          "provider_lastname",
                          "gender",
                          "email",
                          "mobile_no",
                          "password",
                          "confirm_password",
                          "qualifications",
                        ],
                        3: [
                          "address1",
                          "address2",
                          "landmark",
                          "country_code",
                          "state_code",
                          "district_code",
                          "city_code",
                        ],
                      };
                      const toCheck = fieldsByStep[currentStep] || [];
                      const newErrors = {};
                      toCheck.forEach((f) => {
                        const val = formData[f];
                        const err = validateField(f, val);
                        if (err) newErrors[f] = err;
                      });
                      // Additional validation for speciality if available
                      if (currentStep === 1 && dropdowns.specialities.length > 0) {
                        const err = validateField("provider_super_subcat_code", formData.provider_super_subcat_code);
                        if (err) newErrors.provider_super_subcat_code = err;
                      }
                      // If district/city is OTHER, ensure other fields validated
                      if (currentStep === 3 && formData.district_code === "OTHER") {
                        const err = validateField("other_district_name", formData.other_district_name);
                        if (err) newErrors.other_district_name = err;
                      }
                      if (currentStep === 3 && formData.city_code === "OTHER") {
                        const err = validateField("other_city_name", formData.other_city_name);
                        if (err) newErrors.other_city_name = err;
                      }
                      // Step 4: Plan selection validation
                      if (currentStep === 4 && !selectedPlan) {
                        newErrors.provider_plan = "Please select a plan";
                      }
                      setErrors((p) => ({ ...p, ...newErrors }));
                      if (Object.keys(newErrors).length === 0 && validateStep(currentStep)) {
                        setCurrentStep((prev) => prev + 1);
                      }
                    }}
                    disabled={!validateStep(currentStep)}
                  >
                    Continue
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleSubmit}
                  loading={loading}
                  disabled={!validateAll()}
                  className="px-6 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 shadow-sm"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-1.5" />
                      Complete Registration
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </Card>

        <p className="text-center mt-3 text-sm text-secondary-500">
          {isAdminFlow ? (
            <>
              Need to return?{" "}
              <Link to={adminReturnPath} className="text-primary-600 font-semibold hover:underline">Back to Provider List</Link>
            </>
          ) : (
            <>
              Already a partner?{" "}
              <Link to="/provider/login" className="text-primary-600 font-semibold hover:underline">Sign In</Link>
            </>
          )}
        </p>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => !modalContent.isSuccess && setShowModal(false)}
        title={modalContent.title}
      >
        <div className="text-center py-4">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              modalContent.isSuccess ? "bg-primary-100" : "bg-error-100"
            }`}
          >
            {modalContent.isSuccess ? (
              <CheckCircle className="w-9 h-9 text-primary-600" />
            ) : (
              <Shield className="w-9 h-9 text-error-600" />
            )}
          </div>
          <p className="text-secondary-700 mb-5 leading-relaxed">{modalContent.text}</p>
          {modalContent.isSuccess && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5 text-left">
              <div className="flex items-start gap-2.5 mb-2">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <h4 className="text-sm font-semibold text-blue-800">What happens next?</h4>
              </div>
              <ul className="text-xs text-blue-700 space-y-1.5 ml-7">
                {isAdminFlow ? (
                  <>
                    <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />The provider record has been saved through the standard registration workflow</li>
                    <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />The account will continue through the normal verification and activation process</li>
                    <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />You can return to the provider list and continue managing providers</li>
                  </>
                ) : (
                  <>
                    <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />Our admin team will review your application within 24–48 hours</li>
                    <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />You can set up payment method anytime to prepare your account</li>
                    <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />Your account is fully activated when both approval and payment setup are complete</li>
                    <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />Once active, you will be listed in our provider directory</li>
                  </>
                )}
              </ul>
            </div>
          )}
          <Button
            fullWidth
            size="md"
            onClick={() => {
              setShowModal(false);
              if (modalContent.isSuccess) navigate(successRedirectPath);
            }}
          >
            {modalContent.isSuccess
              ? isAdminFlow
                ? "Back to Provider List"
                : "Back to Home"
              : "Try Again"}
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default ProviderSignup;
