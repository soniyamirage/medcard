import React, { useState, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  User,
  MapPin,
  CreditCard,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Heart,
  Mail,
  Phone,
  Calendar,
  Lock,
  ChevronRight,
  Eye,
  EyeOff,
  AlertTriangle,
  Shield,
  Users,
  Star,
} from "lucide-react";
import api, { DataService } from "../../utils/domain";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Card from "../../components/ui/Card";
import Modal from "../../components/ui/Modal";
import useLocationDetection from "../../hooks/useLocationDetection";
import { useDebouncedCallback } from "../../hooks/useDebounce";
import {
  checkSubscriberEmailExists,
  checkSubscriberPhoneExists,
} from "../../services/validationApi";

const steps = [
  { id: 1, name: "Personal", icon: User },
  { id: 2, name: "Location", icon: MapPin },
  { id: 3, name: "Plan", icon: CreditCard },
  { id: 4, name: "Complete Registration", icon: CheckCircle },
];

const SubscriberSignup = ({ isAdminMode } = {}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedPlanId = location.state?.selectedPlanId;
  const isAdminFlow =
    typeof isAdminMode !== "undefined"
      ? isAdminMode
      : location.state?.fromAdmin || false;
  const initialEdit = location.state?.edit || false;
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const initialFormState = {
    subscriber_firstname: "",
    subscriber_middlename: "",
    subscriber_lastname: "",
    gender: "",
    email: "",
    password: "",
    confirmPassword: "",
    mobile: "",
    dob: "",
    address1: "",
    address2: "",
    landmark: "",
    country_code: "",
    state_code: "",
    district_code: "",
    city_code: "",
    other_district_name: "",
    other_city_name: "",
    latitude: "",
    longitude: "",
    subscription_plan: selectedPlanId || "",
    family_count: "",
    card_status: 1,
    payment_method_code: "",
    payment_status_code: "",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [dropdowns, setDropdowns] = useState({
    countries: [],
    states: [],
    districts: [],
    cities: [],
    plans: [],
    paymentMethods: [],
    paymentStatuses: [],
  });
  const [loadingStates, setLoadingStates] = useState({
    countries: false,
    states: false,
    districts: false,
    cities: false,
  });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: "",
    text: "",
    isSuccess: true,
  });
  const [subscriberCode, setSubscriberCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState([]);
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Track the last values confirmed as duplicates to avoid redundant API calls
  const lastExistsEmailRef = useRef(null);
  const lastExistsMobileRef = useRef(null);
  
  // Location detection hook
  const { isDetecting: isDetectingLocationHook, detectLocation: detectLocationHook } = useLocationDetection();

  // Debounced email uniqueness check
  const checkEmailUniqueness = useDebouncedCallback(async (email) => {
    if (!email || email.trim().length === 0) {
      setFieldErrors(prev => ({ ...prev, email: '' }));
      return;
    }

    // Skip API call if format is invalid
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return;

    // Already confirmed as duplicate — show error without another API call
    if (lastExistsEmailRef.current === email) {
      setFieldErrors(prev => ({ ...prev, email: 'Email already exists' }));
      return;
    }

    try {
      const exists = await checkSubscriberEmailExists(email);
      if (exists) {
        lastExistsEmailRef.current = email;
        setFieldErrors(prev => ({ ...prev, email: 'Email already exists' }));
      } else {
        setFieldErrors(prev => ({ ...prev, email: '' }));
      }
    } catch (error) {
      console.error('Error checking email:', error);
    }
  }, 600);

  // Debounced phone uniqueness check
  const checkPhoneUniqueness = useDebouncedCallback(async (phone) => {
    if (!phone || phone.trim().length === 0) {
      setFieldErrors(prev => ({ ...prev, mobile: '' }));
      return;
    }

    // Skip API call if format is invalid (need 10 digits)
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) return;

    // Already confirmed as duplicate — show error without another API call
    if (lastExistsMobileRef.current === phone) {
      setFieldErrors(prev => ({ ...prev, mobile: 'Phone number already used' }));
      return;
    }

    try {
      const exists = await checkSubscriberPhoneExists(phone);
      if (exists) {
        lastExistsMobileRef.current = phone;
        setFieldErrors(prev => ({ ...prev, mobile: 'Phone number already used' }));
      } else {
        setFieldErrors(prev => ({ ...prev, mobile: '' }));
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

  // Trigger phone check when mobile changes
  useEffect(() => {
    if (formData.mobile && formData.mobile.trim().length > 0) {
      checkPhoneUniqueness(formData.mobile);
    }
  }, [formData.mobile, checkPhoneUniqueness]);

  // Debug effect to track countries loading
  useEffect(() => {
    console.log("Dropdowns countries updated:", dropdowns.countries.length);
  }, [dropdowns.countries]);

  // Initialize password validation on component mount
  useEffect(() => {
    if (formData.password) {
      setPasswordErrors(validatePassword(formData.password));
    }
  }, []);

  const handleNext = () => {
    if (validateStep(currentStep)) {
      // Clear errors for current step when moving to next step
      const stepFields = getStepFields(currentStep);
      const clearedErrors = { ...fieldErrors };
      stepFields.forEach(field => {
        delete clearedErrors[field];
      });
      setFieldErrors(clearedErrors);
      
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo(0, 0);
    }
  };

  // Helper function to get fields for each step
  const getStepFields = (step) => {
    switch(step) {
      case 1:
        return ['subscriber_firstname', 'subscriber_middlename', 'subscriber_lastname', 'email', 'mobile', 'gender', 'dob'];
      case 2:
        return ['address1', 'address2', 'landmark', 'country_code', 'state_code', 'district_code', 'city_code', 'other_district_name', 'other_city_name'];
      case 3:
        return ['subscription_plan', 'family_count'];
      default:
        return [];
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo(0, 0);
  };

  // Password validation helper
  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) errors.push("At least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("One uppercase letter");
    if (!/[a-z]/.test(password)) errors.push("One lowercase letter");
    if (!/[0-9]/.test(password)) errors.push("One number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push("One special character");
    return errors;
  };

  // Field validation functions
  const validateField = (name, value, contextData = {}) => {
    switch (name) {
      case 'subscriber_firstname':
        return !value?.trim() ? 'First name is required' : '';
      case 'subscriber_middlename':
        return !value?.trim() ? 'Middle name is required' : '';
      case 'subscriber_lastname':
        return !value?.trim() ? 'Last name is required' : '';
      case 'email':
        if (!value?.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Invalid email format';
        return '';
      case 'mobile':
        if (!value?.trim()) return 'Mobile number is required';
        if (!/^[0-9]{10}$/.test(value.replace(/\s/g, ''))) return 'Mobile number must be 10 digits';
        return '';
      case 'gender':
        return !value ? 'Gender is required' : '';
      case 'dob':
        return !value ? 'Date of birth is required' : '';
      case 'address1':
        return !value?.trim() ? 'Address line 1 is required' : '';
      case 'address2':
        return !value?.trim() ? 'Address line 2 is required' : '';
      case 'landmark':
        return !value?.trim() ? 'Landmark is required' : '';
      case 'country_code':
        return !value ? 'Country is required' : '';
      case 'state_code':
        return !value ? 'State is required' : '';
      case 'district_code':
        return !value ? 'District is required' : '';
      case 'city_code':
        return !value ? 'City is required' : '';
      case 'other_district_name':
        return contextData.district_code === 'OTHER' && !value?.trim() ? 'District name is required' : '';
      case 'other_city_name':
        return contextData.city_code === 'OTHER' && !value?.trim() ? 'City name is required' : '';
      case 'subscription_plan':
        return !value ? 'Please select a subscription plan' : '';
      case 'family_count':
        if (!value?.trim()) return 'Family count is required';
        if (parseInt(value) < 1) return 'Family count must be at least 1';
        return '';
      default:
        return '';
    }
  };

  // Separate validation check that doesn't update state (for button disabled status)
  const isStepValid = useMemo(() => {
    if (currentStep === 1) {
      const requiredFields = ['subscriber_firstname', 'subscriber_middlename', 'subscriber_lastname', 'email', 'mobile', 'gender', 'dob'];
      const fieldsValid = requiredFields.every(field => {
        const error = validateField(field, formData[field], formData);
        return !error;
      });
      
      const hasValidPassword = formData.password && passwordErrors.length === 0;
      const passwordsMatch = formData.password === formData.confirmPassword;
      
      return fieldsValid && hasValidPassword && passwordsMatch;
    }
    
    if (currentStep === 2) {
      const requiredFields = ['address1', 'address2', 'landmark', 'country_code', 'state_code', 'district_code', 'city_code'];
      const fieldsValid = requiredFields.every(field => {
        const error = validateField(field, formData[field], formData);
        return !error;
      });
      
      // Check conditional fields
      let conditionalValid = true;
      if (formData.district_code === 'OTHER') {
        const error = validateField('other_district_name', formData.other_district_name, formData);
        conditionalValid = conditionalValid && !error;
      }
      
      if (formData.city_code === 'OTHER') {
        const error = validateField('other_city_name', formData.other_city_name, formData);
        conditionalValid = conditionalValid && !error;
      }
      
      return fieldsValid && conditionalValid;
    }
    
    if (currentStep === 3) {
      const requiredFields = ['subscription_plan', 'family_count'];
      return requiredFields.every(field => {
        const error = validateField(field, formData[field], formData);
        return !error;
      });
    }
    
    return true;
  }, [currentStep, formData, passwordErrors]);

  const validateStep = (step) => {
    let stepValid = true;
    const errors = {};

    if (step === 1) {
      const requiredFields = ['subscriber_firstname', 'subscriber_middlename', 'subscriber_lastname', 'email', 'mobile', 'gender', 'dob'];
      
      requiredFields.forEach(field => {
        const error = validateField(field, formData[field], formData);
        if (error) {
          errors[field] = error;
          stepValid = false;
        }
      });

      const hasValidPassword = formData.password && passwordErrors.length === 0;
      const passwordsMatch = formData.password === formData.confirmPassword;
      
      if (!hasValidPassword || !passwordsMatch) {
        stepValid = false;
      }
    }
    
    if (step === 2) {
      const requiredFields = ['address1', 'address2', 'landmark', 'country_code', 'state_code', 'district_code', 'city_code'];
      
      requiredFields.forEach(field => {
        const error = validateField(field, formData[field], formData);
        if (error) {
          errors[field] = error;
          stepValid = false;
        }
      });

      // Validate conditional fields
      if (formData.district_code === 'OTHER') {
        const error = validateField('other_district_name', formData.other_district_name, formData);
        if (error) {
          errors['other_district_name'] = error;
          stepValid = false;
        }
      }
      
      if (formData.city_code === 'OTHER') {
        const error = validateField('other_city_name', formData.other_city_name, formData);
        if (error) {
          errors['other_city_name'] = error;
          stepValid = false;
        }
      }
    }
    
    if (step === 3) {
      const requiredFields = ['subscription_plan', 'family_count'];
      
      requiredFields.forEach(field => {
        const error = validateField(field, formData[field], formData);
        if (error) {
          errors[field] = error;
          stepValid = false;
        }
      });
    }

    // Only update field errors if there are actual changes
    const hasChanges = Object.keys(errors).some(key => fieldErrors[key] !== errors[key]);
    if (hasChanges) {
      setFieldErrors(prevErrors => ({
        ...prevErrors,
        ...errors
      }));
    }

    return stepValid;
  };

  /* ================= DYNAMIC CODE LOOKUP HELPER ================= */
  const getCodes = () => {
    const onlineMethod = dropdowns.paymentMethods.find(
      (m) =>
        m.payment_method_name.toLowerCase().includes("online") ||
        m.payment_method_name.toLowerCase().includes("razorpay"),
    );
    const successStatus = dropdowns.paymentStatuses.find(
      (s) =>
        s.payment_status_name.toLowerCase().includes("success") ||
        s.payment_status_name.toLowerCase().includes("paid"),
    );
    const pendingStatus = dropdowns.paymentStatuses.find(
      (s) =>
        s.payment_status_name.toLowerCase().includes("pending") ||
        s.payment_status_name.toLowerCase().includes("initiated"),
    );

    return {
      onlineCode: onlineMethod ? mapPaymentMethodToNumber(onlineMethod) : null,
      successCode: successStatus?.payment_status_code,
      pendingCode: pendingStatus?.payment_status_code,
    };
  };

  const mapPaymentMethodToNumber = (pm) => {
    if (!pm) return null;
    const name = (pm.payment_method_name || pm || "").toString().toLowerCase();
    if (name.includes("cash")) return 0;
    if (name.includes("online") || name.includes("razorpay")) return 1;
    const code = pm.payment_method_code || pm;
    const parsed = parseInt(code);
    return isNaN(parsed) ? 0 : parsed;
  };

  const isPaymentMethodVisible = (pm) => {
    if (!pm) return false;
    if (isAdminFlow) return true;
    const name = (pm.payment_method_name || "").toString().toLowerCase();
    // Allow online payment methods for all users; hide cash/offline for normal users
    return name.includes("online") || name.includes("razorpay");
  };

  useEffect(() => {
    const visible = (dropdowns.paymentMethods || []).filter(
      isPaymentMethodVisible,
    );
    // If only one visible method exists and current selection isn't that, set it automatically
    if (visible.length === 1) {
      const current = formData.payment_method_code;
      const vCode = mapPaymentMethodToNumber(visible[0]);
      if (current !== vCode)
        setFormData((prev) => ({ ...prev, payment_method_code: vCode }));
    }
  }, [dropdowns.paymentMethods, isAdminFlow]);

  /* ================= DATA FETCHING ================= */
  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (formData.country_code) fetchStates(formData.country_code);
    else
      setDropdowns((prev) => ({
        ...prev,
        states: [],
        districts: [],
        cities: [],
      }));
  }, [formData.country_code]);

  useEffect(() => {
    if (formData.state_code) fetchDistricts(formData.state_code);
    else setDropdowns((prev) => ({ ...prev, districts: [], cities: [] }));
  }, [formData.state_code]);

  useEffect(() => {
    if (formData.district_code && formData.district_code !== "OTHER")
      fetchCities(formData.district_code);
    else setDropdowns((prev) => ({ ...prev, cities: [] }));
  }, [formData.district_code]);

  const fetchInitialData = async () => {
    try {
      setLoadingStates((prev) => ({ ...prev, countries: true }));

      // Fetch plans and payment data from API
      const [cRes, pRes, pmRes, psRes] = await Promise.all([
        DataService.getAll("countries"),
        DataService.getAll("subscription_plan"),
        api.get("payment_methods_master/"),
        api.get("payment_status_master/"),
      ]);

      setDropdowns((prev) => ({
        ...prev,
        countries: cRes.data.results || cRes.data || [],
        plans: pRes.data.results || pRes.data,
        paymentMethods: pmRes.data.results || pmRes.data,
        paymentStatuses: psRes.data.results || psRes.data,
      }));

      console.log("Countries set in dropdown state");

      const pmList = pmRes.data.results || pmRes.data || [];
      const firstVisible =
        pmList.find((m) => isPaymentMethodVisible(m)) || pmList[0];
      if (firstVisible) {
        setFormData((prev) => ({
          ...prev,
          payment_method_code: mapPaymentMethodToNumber(firstVisible),
        }));
      }
    } catch (err) {
      console.error("Init Error:", err);
    } finally {
      setLoadingStates((prev) => ({ ...prev, countries: false }));
    }
  };

  // If navigated from admin for edit/create, prefill when payment methods are loaded
  useEffect(() => {
    const sub = location.state?.subscriber;
    if (!sub) return;
    if (!dropdowns.paymentMethods || dropdowns.paymentMethods.length === 0)
      return;
    try {
      const match = dropdowns.paymentMethods.find(
        (m) =>
          m.payment_method_code === sub.payment_method_code ||
          m.payment_method_name === sub.payment_method_code ||
          m.id === sub.payment_method_code,
      );
      const pmValue = match
        ? mapPaymentMethodToNumber(match)
        : isNaN(parseInt(sub.payment_method_code))
          ? sub.payment_method_code
          : parseInt(sub.payment_method_code);
      setFormData((prev) => ({
        ...prev,
        ...sub,
        gender: sub.gender !== null && sub.gender !== undefined ? String(sub.gender) : "",
        password: "",
        confirmPassword: "", // Clear confirm password for security
        payment_method_code: pmValue,
        subscription_plan: sub.subscription_plan
          ? sub.subscription_plan.toString()
          : prev.subscription_plan,
      }));
      if (initialEdit) setIsEditMode(true);
    } catch (err) {
      console.error("Prefill admin subscriber error", err);
    }
  }, [dropdowns.paymentMethods]);

  const fetchStates = async (countryCode) => {
    try {
      setLoadingStates((prev) => ({ ...prev, states: true }));
      const res = await DataService.getAll("states", {
        country_code: countryCode,
      });
      setDropdowns((prev) => ({
        ...prev,
        states: res.data.results || res.data,
      }));
    } catch (err) {
      console.error("State Error:", err);
    } finally {
      setLoadingStates((prev) => ({ ...prev, states: false }));
    }
  };

  const fetchDistricts = async (stateCode) => {
    try {
      setLoadingStates((prev) => ({ ...prev, districts: true }));
      const res = await DataService.getAll("districts", {
        state_code: stateCode,
      });
      setDropdowns((prev) => ({
        ...prev,
        districts: res.data.results || res.data,
      }));
    } catch (err) {
      console.error("District Error:", err);
    } finally {
      setLoadingStates((prev) => ({ ...prev, districts: false }));
    }
  };

  const fetchCities = async (districtCode) => {
    try {
      setLoadingStates((prev) => ({ ...prev, cities: true }));
      const res = await DataService.getAll("cities", {
        district_code: districtCode,
      });
      setDropdowns((prev) => ({
        ...prev,
        cities: res.data.results || res.data,
      }));
    } catch (err) {
      console.error("City Error:", err);
    } finally {
      setLoadingStates((prev) => ({ ...prev, cities: false }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "country_code"
        ? { state_code: "", district_code: "", city_code: "" }
        : {}),
      ...(name === "state_code" ? { district_code: "", city_code: "" } : {}),
      ...(name === "district_code"
        ? { city_code: "", other_district_name: "" }
        : {}),
      ...(name === "city_code" && value !== "OTHER"
        ? { other_city_name: "" }
        : {}),
    }));

    // Clear duplicate-tracking cache so the next debounced check makes a fresh API call
    if (name === 'email') lastExistsEmailRef.current = null;
    if (name === 'mobile') lastExistsMobileRef.current = null;

    // Always clear the inline error immediately when the user edits the field
    setFieldErrors(prev => ({ ...prev, [name]: '' }));

    // Real-time password validation
    if (name === "password") {
      setPasswordErrors(validatePassword(value));
      if (formData.confirmPassword && value !== formData.confirmPassword) {
        setConfirmPasswordError("Passwords do not match");
      } else {
        setConfirmPasswordError("");
      }
    }

    // Real-time confirm password validation
    if (name === "confirmPassword") {
      if (value && value !== formData.password) {
        setConfirmPasswordError("Passwords do not match");
      } else {
        setConfirmPasswordError("");
      }
    }
  };

  // Location detection function using the new hook
  const detectLocation = async () => {
    await detectLocationHook(
      (locationData) => {
        // Success callback - populate form fields with detected location
        console.log('Location detected successfully:', locationData);
        
        const updatedFormData = {
          ...formData,
          address1: locationData.address1 || '',
          address2: locationData.address2 || '',
          landmark: locationData.landmark || '',
          latitude: locationData.latitude?.toString() || '',
          longitude: locationData.longitude?.toString() || '',
        };

        // Auto-select matching dropdown values if found
        if (locationData.country_code) {
          updatedFormData.country_code = locationData.country_code;
          
          // Trigger state loading for the selected country
          if (locationData.country_code !== formData.country_code) {
            fetchStates(locationData.country_code);
          }
        }
        
        if (locationData.state_code) {
          updatedFormData.state_code = locationData.state_code;
          
          // Trigger district loading for the selected state
          if (locationData.state_code !== formData.state_code) {
            fetchDistricts(locationData.state_code);
          }
        }
        
        if (locationData.district_code) {
          updatedFormData.district_code = locationData.district_code;
          
          // Trigger city loading for the selected district
          if (locationData.district_code !== formData.district_code) {
            fetchCities(locationData.district_code);
          }
        }
        
        if (locationData.city_code) {
          updatedFormData.city_code = locationData.city_code;
        }

        // If postcode is available, you could also set it
        if (locationData.postcode) {
          updatedFormData.pincode = locationData.postcode;
        }

        setFormData(updatedFormData);
      },
      (errorData) => {
        // Error callback - show error modal
        console.error('Location detection failed:', errorData);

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

  const handleRegister = async () => {
    setLoading(true);
    try {
      const codes = getCodes();
      const selectedPlan = dropdowns.plans.find(
        (p) => p.id === parseInt(formData.subscription_plan),
      );
      if (!selectedPlan) throw new Error("Invalid Plan");

      const finalDistrict =
        formData.district_code === "OTHER"
          ? formData.other_district_name
          : formData.district_code;
      const finalCity =
        formData.city_code === "OTHER"
          ? formData.other_city_name
          : formData.city_code;

      const payload = {
        ...formData,
        gender: formData.gender !== "" ? parseInt(formData.gender) : null,
        district_code: finalDistrict,
        city_code: finalCity,
        subscription_plan: parseInt(formData.subscription_plan),
        family_count: parseInt(formData.family_count) || 0,
        subscription_plan_code: selectedPlan.plan_code,
        payment_status_code: codes.pendingCode,
      };

      // Clean up payload - remove confirm password and other fields
      delete payload.confirmPassword;
      delete payload.other_district_name;
      delete payload.other_city_name;

      if (isEditMode) {
        // admin edit or edit via signup
        await api.put(
          `subscribers/update/${formData.subscriber_code}/`,
          payload,
        );
        setModalContent({
          title: "Update Success",
          text: "Subscriber updated.",
          isSuccess: true,
        });
        setShowModal(true);
      } else {
        const res = await api.post("subscribers/create/", payload);
        const actualSubscriberCode = res.data.subscriber_code || res.data.id;
        setSubscriberCode(actualSubscriberCode);
        // NOTE: No welcome email is sent at registration.
        // Email is only sent after successful payment verification.
        
        setModalContent({
          title: "Registration Submitted!",
          text: `Your Subscriber ID is ${actualSubscriberCode}. Your registration is now pending admin verification. Once approved, you will need to complete payment to activate your account.`,
          isSuccess: true,
        });
        setShowModal(true);
      }
    } catch (err) {
      console.error("Error:", err);
      
      // Extract error message from API response
      let errorText = "Check your inputs and try again.";
      let hasFieldErrors = false;
      const newFieldErrors = { ...fieldErrors };
      
      if (err.response?.data?.details) {
        // Backend validation errors - extract field-specific messages and set inline
        const details = err.response.data.details;
        
        // Map backend field names to form field names
        if (details.email) {
          newFieldErrors.email = Array.isArray(details.email) 
            ? details.email[0] 
            : details.email;
          hasFieldErrors = true;
        }
        if (details.mobile) {
          newFieldErrors.mobile = Array.isArray(details.mobile) 
            ? details.mobile[0] 
            : details.mobile;
          hasFieldErrors = true;
        }
        if (details.phone_number) {
          newFieldErrors.mobile = Array.isArray(details.phone_number) 
            ? details.phone_number[0] 
            : details.phone_number;
          hasFieldErrors = true;
        }
        if (details.password) {
          newFieldErrors.password = Array.isArray(details.password) 
            ? details.password[0] 
            : details.password;
          hasFieldErrors = true;
        }
        
        // Set the field errors state for inline display
        setFieldErrors(newFieldErrors);
        
        // Only show modal if there are non-field validation errors
        if (!hasFieldErrors) {
          const errorMessages = Object.entries(details)
            .map(([field, errors]) => 
              `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
            )
            .join("\n");
          errorText = errorMessages;
          setModalContent({
            title: "Registration Failed",
            text: errorText,
            isSuccess: false,
          });
          setShowModal(true);
        }
      } else if (err.message) {
        setModalContent({
          title: "Registration Failed",
          text: err.message,
          isSuccess: false,
        });
        setShowModal(true);
      } else {
        setModalContent({
          title: "Registration Failed",
          text: errorText,
          isSuccess: false,
        });
        setShowModal(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper function to render form steps
  const renderFormStep = () => {
    const errMsg = (key) =>
      fieldErrors[key] ? (
        <p className="text-xs text-error-600 flex items-center gap-1 mt-0.5">
          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
          {fieldErrors[key]}
        </p>
      ) : null;

    const selectCls = (errKey) =>
      `w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:outline-none transition-all duration-200 appearance-none cursor-pointer bg-white hover:border-primary-400 disabled:bg-secondary-100 disabled:cursor-not-allowed ${
        fieldErrors[errKey]
          ? "border-error-500 focus:border-error-500 focus:ring-error-500"
          : "border-secondary-300 focus:border-primary-500 focus:ring-primary-500"
      }`;

    const inputCls = (errKey) =>
      `transition-all duration-200 hover:border-primary-400 ${
        fieldErrors[errKey] ? "border-error-500 focus:border-error-500 focus:ring-error-500" : ""
      }`;

    switch (currentStep) {
      case 1:
        return (
          <div>
            <div className="flex items-center gap-2.5 mb-3 pb-2 border-b border-slate-100">
              <div className="p-1.5 bg-primary-50 rounded-lg">
                <User className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-secondary-900">Personal Information</h3>
                <p className="text-sm text-secondary-500">Tell us a bit about yourself to get started.</p>
              </div>
            </div>

            {/* Names — 3 columns */}
            <div className="grid grid-cols-3 gap-2.5 mb-2.5">
              <div>
                <Input label="First Name *" name="subscriber_firstname" value={formData.subscriber_firstname} required onChange={handleChange} className={inputCls("subscriber_firstname")} />
                {errMsg("subscriber_firstname")}
              </div>
              <div>
                <Input label="Middle Name *" name="subscriber_middlename" value={formData.subscriber_middlename} required onChange={handleChange} className={inputCls("subscriber_middlename")} />
                {errMsg("subscriber_middlename")}
              </div>
              <div>
                <Input label="Last Name *" name="subscriber_lastname" value={formData.subscriber_lastname} required onChange={handleChange} className={inputCls("subscriber_lastname")} />
                {errMsg("subscriber_lastname")}
              </div>
            </div>

            {/* Contact + Demographics — 4 columns */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-2.5">
              <div>
                <Input type="email" label="Email *" name="email" value={formData.email} required onChange={handleChange} icon={<Mail className="w-4 h-4" />} className={inputCls("email")} />
                {errMsg("email")}
              </div>
              <div>
                <Input label="Mobile *" name="mobile" value={formData.mobile} required onChange={handleChange} icon={<Phone className="w-4 h-4" />} className={inputCls("mobile")} placeholder="10-digit number" />
                {errMsg("mobile")}
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1.5">Gender *</label>
                <select name="gender" value={formData.gender} required onChange={handleChange} className={selectCls("gender")}>
                  <option value="">Select</option>
                  <option value="0">Male</option>
                  <option value="1">Female</option>
                  <option value="2">Other</option>
                </select>
                {errMsg("gender")}
              </div>
              <div>
                <Input type="date" label="Date of Birth *" name="dob" value={formData.dob} required onChange={handleChange} icon={<Calendar className="w-4 h-4" />} className={inputCls("dob")} />
                {errMsg("dob")}
              </div>
            </div>

            {/* Passwords — 2 columns */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1.5">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    required
                    onChange={handleChange}
                    className={`w-full pl-9 pr-9 py-2.5 text-sm border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                      passwordErrors.length > 0 && formData.password
                        ? "border-error-500 focus:border-error-500 focus:ring-error-500"
                        : "border-secondary-300 focus:border-primary-500 focus:ring-primary-500 hover:border-primary-400"
                    }`}
                    placeholder="Create a strong password"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600 transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formData.password && (
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
                    {[
                      { text: "8+ chars", valid: formData.password.length >= 8 },
                      { text: "Uppercase", valid: /[A-Z]/.test(formData.password) },
                      { text: "Lowercase", valid: /[a-z]/.test(formData.password) },
                      { text: "Number", valid: /[0-9]/.test(formData.password) },
                      { text: "Special char", valid: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password) },
                    ].map((req, idx) => (
                      <span key={idx} className={`flex items-center gap-1 text-[11px] ${req.valid ? "text-success-600" : "text-secondary-400"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${req.valid ? "bg-success-500" : "bg-secondary-300"}`} />
                        {req.text}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1.5">Confirm Password *</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    required
                    onChange={handleChange}
                    className={`w-full pl-9 pr-9 py-2.5 text-sm border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                      confirmPasswordError && formData.confirmPassword
                        ? "border-error-500 focus:border-error-500 focus:ring-error-500"
                        : formData.confirmPassword && formData.password === formData.confirmPassword
                        ? "border-success-500 focus:border-success-500 focus:ring-success-500"
                        : "border-secondary-300 focus:border-primary-500 focus:ring-primary-500 hover:border-primary-400"
                    }`}
                    placeholder="Confirm your password"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600 transition-colors">
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPasswordError ? (
                  <p className="text-xs text-error-600 flex items-center gap-1 mt-1">
                    <AlertTriangle className="w-3 h-3" />
                    {confirmPasswordError}
                  </p>
                ) : formData.confirmPassword && formData.password === formData.confirmPassword ? (
                  <p className="text-xs text-success-600 flex items-center gap-1 mt-1">
                    <CheckCircle className="w-3 h-3" />
                    Passwords match!
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-primary-50 rounded-lg">
                  <MapPin className="w-4 h-4 text-primary-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-secondary-900">Address & Location</h3>
                  <p className="text-xs text-secondary-500">Help us know where you're located for better service.</p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={detectLocation}
                disabled={isDetectingLocationHook}
                className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 flex-shrink-0"
              >
                {isDetectingLocationHook ? (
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

            <div className="grid grid-cols-2 gap-2.5 mb-2.5">
              <div className="col-span-2">
                <Input label="Address Line 1 *" name="address1" value={formData.address1} required onChange={handleChange} className={inputCls("address1")} placeholder="Street, house number, apartment" />
                {errMsg("address1")}
              </div>
              <div>
                <Input label="Address Line 2 *" name="address2" value={formData.address2} required onChange={handleChange} className={inputCls("address2")} placeholder="Apartment, suite, unit" />
                {errMsg("address2")}
              </div>
              <div>
                <Input label="Landmark *" name="landmark" value={formData.landmark} required onChange={handleChange} className={inputCls("landmark")} placeholder="Nearby landmark" />
                {errMsg("landmark")}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1.5">Country *</label>
                <select name="country_code" value={formData.country_code} onChange={handleChange} required disabled={loadingStates.countries} className={selectCls("country_code")}>
                  <option value="">{loadingStates.countries ? "Loading..." : "Select Country"}</option>
                  {dropdowns.countries.map((c) => (
                    <option key={c.country_code} value={c.country_code}>{c.country_name}</option>
                  ))}
                </select>
                {errMsg("country_code")}
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1.5">State *</label>
                <select name="state_code" value={formData.state_code} onChange={handleChange} required disabled={!formData.country_code || loadingStates.states} className={selectCls("state_code")}>
                  <option value="">{loadingStates.states ? "Loading..." : !formData.country_code ? "Select country first" : "Select State"}</option>
                  {dropdowns.states.map((s) => (
                    <option key={s.state_code} value={s.state_code}>{s.state_name}</option>
                  ))}
                </select>
                {errMsg("state_code")}
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1.5">District *</label>
                <select name="district_code" value={formData.district_code} required onChange={handleChange} disabled={!formData.state_code || loadingStates.districts} className={selectCls("district_code")}>
                  <option value="">{loadingStates.districts ? "Loading..." : !formData.state_code ? "Select state first" : "Select District"}</option>
                  {dropdowns.districts.map((d) => (
                    <option key={d.district_code} value={d.district_code}>{d.district_name}</option>
                  ))}
                  <option value="OTHER">--- OTHER ---</option>
                </select>
                {errMsg("district_code")}
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1.5">City *</label>
                <select name="city_code" value={formData.city_code} required onChange={handleChange} disabled={!formData.district_code || formData.district_code === "OTHER" || loadingStates.cities} className={selectCls("city_code")}>
                  <option value="">{loadingStates.cities ? "Loading..." : !formData.district_code ? "Select district first" : "Select City"}</option>
                  {dropdowns.cities.map((ct) => (
                    <option key={ct.city_code} value={ct.city_code}>{ct.city_name}</option>
                  ))}
                  <option value="OTHER">--- OTHER ---</option>
                </select>
                {errMsg("city_code")}
              </div>
              {formData.district_code === "OTHER" && (
                <div>
                  <Input label="District Name *" name="other_district_name" value={formData.other_district_name} required onChange={handleChange} className={inputCls("other_district_name")} placeholder="Enter district name" />
                  {errMsg("other_district_name")}
                </div>
              )}
              {formData.city_code === "OTHER" && (
                <div>
                  <Input label="City Name *" name="other_city_name" value={formData.other_city_name} required onChange={handleChange} className={inputCls("other_city_name")} placeholder="Enter city name" />
                  {errMsg("other_city_name")}
                </div>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div>
            <div className="flex items-center gap-2.5 mb-3 pb-2 border-b border-slate-100">
              <div className="p-1.5 bg-primary-50 rounded-lg">
                <CreditCard className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-secondary-900">Choose Your Plan</h3>
                <p className="text-xs text-secondary-500">Select the perfect healthcare plan for you and your family.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-3">
              {dropdowns.plans.map((plan, idx) => {
                const isSelected = parseInt(formData.subscription_plan) === plan.id;
                const isPopular = idx === 1;
                // Static feature lists per plan tier (0=Silver, 1=Gold, 2=Platinum)
                const featureSets = [
                  [
                    "Single member coverage",
                    "Access to all providers",
                    "Up to 30% discount",
                    "Digital health card",
                    "Priority booking",
                    "Email support",
                  ],
                  [
                    "Up to 5 family members",
                    "Access to all providers",
                    "Up to 45% discount",
                    "Digital health cards",
                    "Priority booking",
                    "Phone & email support",
                    "Family health tracking",
                  ],
                  [
                    "Unlimited members",
                    "Access to all providers",
                    "Up to 60% discount",
                    "Branded health cards",
                    "Dedicated account manager",
                    "24/7 priority support",
                    "Analytics dashboard",
                  ],
                ];
                const features = featureSets[idx] || featureSets[0];
                return (
                  <div
                    key={plan.id}
                    className={`relative flex flex-col rounded-2xl border-2 transition-all duration-200 overflow-hidden ${
                      fieldErrors.subscription_plan
                        ? "border-error-400 bg-error-50"
                        : isSelected
                        ? "border-primary-500 shadow-xl ring-2 ring-primary-100"
                        : isPopular
                        ? "border-primary-300 shadow-md"
                        : "border-slate-200 bg-white hover:border-primary-300 hover:shadow-md"
                    }`}
                  >
                    {/* Most Popular badge */}
                    {isPopular && (
                      <div className="absolute -top-0 left-1/2 -translate-x-1/2 z-10">
                        <span className="inline-flex items-center gap-1 bg-primary-600 text-white text-[10px] font-bold uppercase tracking-wide px-3 py-1 rounded-b-xl shadow">
                          <Star className="w-2.5 h-2.5 fill-white" />
                          Most Popular
                        </span>
                      </div>
                    )}

                    <div className={`p-4 ${isPopular ? "pt-6" : ""} flex flex-col h-full`}>
                      {/* Plan name & price */}
                      <div className="mb-3">
                        <h4 className={`text-base font-bold mb-1 ${
                          isSelected ? "text-primary-700" : "text-secondary-900"
                        }`}>{plan.plan_name}</h4>
                        <div className="flex items-baseline gap-1">
                          <span className={`text-3xl font-extrabold ${
                            isSelected ? "text-primary-600" : isPopular ? "text-primary-600" : "text-secondary-900"
                          }`}>₹{plan.price}</span>
                          <span className="text-xs text-secondary-500 font-medium">/month</span>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="border-t border-slate-100 mb-3" />

                      {/* Features */}
                      <ul className="space-y-1.5 mb-4 flex-1">
                        {features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-xs text-secondary-700">
                            <CheckCircle className="w-3.5 h-3.5 text-primary-500 flex-shrink-0 mt-0.5" />
                            {feat}
                          </li>
                        ))}
                      </ul>

                      {/* Select button */}
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((p) => ({ ...p, subscription_plan: plan.id.toString() }));
                          if (fieldErrors.subscription_plan)
                            setFieldErrors((prev) => ({ ...prev, subscription_plan: "" }));
                        }}
                        className={`w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200 border-2 ${
                          isSelected
                            ? "bg-primary-600 border-primary-600 text-white shadow"
                            : isPopular
                            ? "bg-white border-primary-600 text-primary-600 hover:bg-primary-700"
                            : "bg-white border-primary-500 text-primary-600 hover:bg-primary-50"
                        }`}
                      >
                        {isSelected ? "Selected" : "Select"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {fieldErrors.subscription_plan && (
              <p className="text-xs text-error-600 flex items-center gap-1 mb-3 justify-center">
                <AlertTriangle className="w-3 h-3" />
                {fieldErrors.subscription_plan}
              </p>
            )}

            <div className="max-w-xs mx-auto">
              <Input
                label="Family Members Count *"
                type="number"
                name="family_count"
                value={formData.family_count}
                required
                onChange={handleChange}
                className={`text-center ${inputCls("family_count")}`}
                placeholder="1"
                min="1"
                helperText="Number of family members to include"
              />
              {errMsg("family_count")}
            </div>
          </div>
        );

      case 4:
        return (
          <div>
            <div className="flex items-center gap-2.5 mb-3 pb-2 border-b border-slate-100">
              <div className="p-1.5 bg-primary-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-secondary-900">Registration Summary</h3>
                <p className="text-xs text-secondary-500">Review your information before completing registration.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="text-xs font-bold text-secondary-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  Personal Details
                </h4>
                <dl className="space-y-2">
                  {[
                    ["Full Name", `${formData.subscriber_firstname} ${formData.subscriber_middlename} ${formData.subscriber_lastname}`.trim()],
                    ["Email", formData.email],
                    ["Mobile", formData.mobile],
                    ["Date of Birth", formData.dob],
                    ["Gender", (["Male", "Female", "Other"])[parseInt(formData.gender)] ?? "—"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between text-sm gap-2">
                      <dt className="text-secondary-500 flex-shrink-0">{label}</dt>
                      <dd className="font-medium text-secondary-900 text-right truncate" title={String(value)}>{value || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-3">
                <div className="p-4 bg-primary-50 rounded-xl border-2 border-primary-200 relative overflow-hidden">
                  <div className="absolute top-0 right-0 py-1 px-3 bg-primary-600 text-white text-[10px] uppercase font-bold rounded-bl-lg">
                    Selected
                  </div>
                  <h4 className="text-xs font-bold text-secondary-700 uppercase tracking-wider mb-2 flex items-center gap-1.5 pr-16">
                    <CreditCard className="w-3.5 h-3.5" />
                    Selected Plan
                  </h4>
                  <p className="text-base font-bold text-secondary-900">
                    {dropdowns.plans.find((p) => p.id === parseInt(formData.subscription_plan))?.plan_name}
                  </p>
                  <p className="text-2xl font-black text-primary-600 mt-1">
                    ₹{dropdowns.plans.find((p) => p.id === parseInt(formData.subscription_plan))?.price}
                    <span className="text-sm font-medium text-secondary-500">/mo</span>
                  </p>
                  <p className="text-xs text-secondary-600 flex items-center gap-1.5 mt-2">
                    <Users className="w-3.5 h-3.5" />
                    {formData.family_count || 1} Family Member(s) included
                  </p>
                </div>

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
        );

      default:
        return null;
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50">
      <div className="max-w-[1100px] mx-auto px-3 sm:px-4 pt-3 pb-4">
        {/* Page heading */}
        <div className="text-center mb-2">
          <h1 className="text-3xl font-extrabold text-secondary-900">Create Your Account</h1>
          <p className="text-xl text-secondary-500 mt-0.5">
            Join <span className="text-primary-600 font-semibold">Medcard</span> and transform your healthcare experience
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

        {/* Main form card */}
        <Card className="overflow-hidden border border-slate-200 shadow-md bg-white">
          <div className="p-4 md:p-5">{renderFormStep()}</div>

          {/* Navigation footer */}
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
              {currentStep < 4 ? (
                <Button size="md" onClick={handleNext} disabled={!isStepValid} className="px-6 shadow-sm">
                  Continue
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleRegister}
                  loading={loading}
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
      </div>

      {/* Success/Error Modal */}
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
              <AlertTriangle className="w-9 h-9 text-error-600" />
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
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                  Admin team will review your application within 24–48 hours
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                  You'll receive an onboarding email with detailed plan information
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                  Secure payment link will be included for subscription activation
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                  Your Medcard will be activated immediately after payment
                </li>
              </ul>
            </div>
          )}
          <Button
            fullWidth
            size="md"
            onClick={() => {
              setShowModal(false);
              if (modalContent.isSuccess)
                navigate(isAdminFlow ? "/admin/verify-subscribers" : "/");
            }}
          >
            {modalContent.isSuccess
              ? isAdminFlow
                ? "Back to Verifications"
                : "Back to Home"
              : "Try Again"}
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default SubscriberSignup;
