export const initialState = {
  tests: [],
  total: 0,
  customFields: [],
  grandTotal: 0,
  discount: 0,
  loading: true,
  creating: false,
  total_PC_commision: 0,
  mainCategories: [],
  subCategories: [],
  subCatLoading: false,
  patient: null,
  patientsList: [],
  beddingCharge: 0,
  admittedDays: 0,
  medicineCharge: 0,
  serviceCharge: 0,
  doctors: [],
  selectedDoctor: "",
  pcs: [],
  vatPercentage: 0,
  vatAmount: 0,
  paidAmount: 0,
  due: 0,
  refferedBy: "",
};

const recalculate = (draft) => {
  const testsTotal = draft.tests.reduce((sum, t) => sum + (Number(t.charge) || 0), 0);
  const pcCommission = draft.tests.reduce(
    (sum, t) => sum + Math.ceil(((Number(t.charge) || 0) * (Number(t.pcRate) || 0)) / 100),
    0
  );
  const customTotal = draft.customFields.reduce(
    (sum, f) => sum + (f.name?.trim() ? Math.max(0, Number(f.amount) || 0) : 0),
    0
  );
  const beddingRate = Number(draft.patient?.bed?.category?.charge) || 0;
  const admittedDays = Math.max(0, Number(draft.admittedDays) || 0);
  const beddingCharge = beddingRate * admittedDays;
  const medicineCharge = Math.max(0, Number(draft.medicineCharge) || 0);
  const serviceCharge = Math.max(0, Number(draft.serviceCharge) || 0);

  const total = testsTotal + beddingCharge + medicineCharge + serviceCharge + customTotal;
  const vatPercentage = Math.min(100, Math.max(0, Number(draft.vatPercentage) || 0));
  const vatAmount = Math.ceil((total * vatPercentage) / 100);
  const discount = Math.min(total + vatAmount, Math.max(0, Number(draft.discount) || 0));
  const grandTotal = Math.max(0, total + vatAmount - discount);
  const paidAmount = Math.min(grandTotal, Math.max(0, Number(draft.paidAmount) || 0));
  const due = Math.max(0, grandTotal - paidAmount);

  return {
    ...draft,
    beddingCharge,
    admittedDays,
    medicineCharge,
    serviceCharge,
    total,
    vatPercentage,
    vatAmount,
    discount,
    grandTotal,
    paidAmount,
    due,
    total_PC_commision: pcCommission,
  };
};

export function reducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_CREATING":
      return { ...state, creating: action.payload };
    case "SET_SUB_CAT_LOADING":
      return { ...state, subCatLoading: action.payload };
    case "SET_MAIN_CATEGORIES":
      return { ...state, mainCategories: action.payload || [] };
    case "SET_SUB_CATEGORIES":
      return { ...state, subCategories: action.payload || [] };
    case "SET_PATIENTS_LIST":
      return { ...state, patientsList: action.payload || [] };
    case "SET_PATIENT":
      return recalculate({
        ...state,
        patient: action.payload || null,
        admittedDays: 0,
      });
    case "SET_DOCTORS":
      return { ...state, doctors: action.payload || [] };
    case "SET_PCS":
      return { ...state, pcs: action.payload || [] };
    case "SET_SELECTED_DOCTOR":
      return { ...state, selectedDoctor: action.payload };
    case "SET_REFFERED_BY":
      return { ...state, refferedBy: action.payload };

    case "ADD_TEST": {
      const id = action.payload;
      if (!id || state.tests.some((c) => c._id === id)) return state;
      const found = state.subCategories.find((c) => c._id === id);
      if (!found) return state;
      return recalculate({
        ...state,
        tests: [...state.tests, found],
        subCategories: state.subCategories.filter((c) => c._id !== id),
      });
    }

    case "REMOVE_TEST": {
      const removed = state.tests.find((c) => c._id === action.payload);
      if (!removed) return state;
      return recalculate({
        ...state,
        tests: state.tests.filter((c) => c._id !== action.payload),
        subCategories: [...state.subCategories, removed],
      });
    }

    case "SET_ADMITTED_DAYS":
      return recalculate({ ...state, admittedDays: action.payload });
    case "SET_MEDICINE_CHARGE":
      return recalculate({ ...state, medicineCharge: action.payload });
    case "SET_SERVICE_CHARGE":
      return recalculate({ ...state, serviceCharge: action.payload });

    case "ADD_CUSTOM_FIELD":
      return {
        ...state,
        customFields: [
          ...state.customFields,
          { id: Date.now(), name: "", amount: 0 },
        ],
      };
    case "UPDATE_CUSTOM_FIELD":
      return recalculate({
        ...state,
        customFields: state.customFields.map((f) =>
          f.id === action.payload.id ? { ...f, ...action.payload.patch } : f
        ),
      });
    case "REMOVE_CUSTOM_FIELD":
      return recalculate({
        ...state,
        customFields: state.customFields.filter((f) => f.id !== action.payload),
      });

    case "SET_VAT_PERCENTAGE":
      return recalculate({ ...state, vatPercentage: action.payload });
    case "SET_DISCOUNT":
      return recalculate({ ...state, discount: action.payload });
    case "SET_PAID_AMOUNT":
      return recalculate({ ...state, paidAmount: action.payload });

    default:
      return state;
  }
}
