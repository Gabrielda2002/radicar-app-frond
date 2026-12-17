import { useEffect, useRef, useState } from "react";
import { useFormik, type FormikHelpers } from "formik";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import type {
  ITurnoCreatedTicket,
  ITurnoRequest,
  ITurnoRequestForm,
  ITurnoSedeConfig,
  TurnoIssueResultType,
} from "@/models/ITurnos";
import { getTurnoError } from "../services/turnos.service";
import { getTurnoPriority } from "../utils/turnoPriority";
import { useStoreTurnoRequest } from "../store/useStoreTurnoRequest";

const identitySchema = Yup.object({
  documentNumber: Yup.string()
    .trim()
    .matches(/^\d+$/, "Ingresa solo números")
    .min(5, "Ingresa al menos 5 dígitos")
    .max(20, "Ingresa máximo 20 dígitos")
    .required("Ingresa tu número de documento"),
});

const detailsSchema = Yup.object({
  documentTypeId: Yup.string().required("Selecciona un tipo de documento"),
  name: Yup.string()
    .trim()
    .min(3, "Ingresa tu nombre completo")
    .max(250, "Ingresa máximo 250 caracteres")
    .required("Ingresa tu nombre completo"),
  phoneNumber: Yup.string()
    .trim()
    .matches(/^\d+$/, "Ingresa solo números")
    .max(10, "Ingresa máximo 10 dígitos")
    .required("Ingresa tu número de celular"),
});

const prioritySchema = Yup.object({
  priorityCondition: Yup.string()
    .oneOf([
      "ADULTO_MAYOR",
      "GESTANTE",
      "DISCAPACIDAD",
      "NINO_EN_BRAZOS",
      "NINGUNA",
    ])
    .required("Selecciona la condición que aplica"),
});

const getLocation = (): Promise<GeolocationPosition> =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation)
      return reject(
        new Error(
          "Tu navegador no permite obtener la ubicación. Intenta desde otro dispositivo.",
        ),
      );
    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) => {
        const messages: Record<number, string> = {
          1: "Autoriza el acceso a tu ubicación en los permisos del navegador y vuelve a intentar.",
          2: "No pudimos obtener tu ubicación. Comprueba que esté activada y vuelve a intentar.",
          3: "La ubicación tardó más de lo esperado. Vuelve a intentar desde la sede.",
        };
        reject(
          new Error(
            messages[error.code] ||
              "No pudimos obtener tu ubicación. Vuelve a intentar.",
          ),
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });

const isClassificationSelectable = (
  config: ITurnoSedeConfig,
  code: string,
): boolean => {
  const item = config.classifications.find((option) => option.code === code);
  if (!item) return false;
  if (config.services.length === 0 && item.requiresServiceSelection !== false) {
    return false;
  }
  return true;
};

const getSelectableClassifications = (config: ITurnoSedeConfig) =>
  config.services.length === 0
    ? config.classifications.filter(
        ({ requiresServiceSelection }) => requiresServiceSelection === false,
      )
    : config.classifications;

interface UseTurnoRequestFormOptions {
  mode?: "public" | "atril";
  onCredentialLost?: () => void;
}

export const useTurnoRequestForm = (
  slug: string,
  config: ITurnoSedeConfig,
  options: UseTurnoRequestFormOptions = {},
) => {
  const navigate = useNavigate();
  const isAtril = options.mode === "atril";
  const onCredentialLost = options.onCredentialLost;
  const [step, setStep] = useState<number>(0);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [issuedTicket, setIssuedTicket] = useState<ITurnoCreatedTicket | null>(
    null,
  );
  const [activeTicket, setActiveTicket] =
    useState<TurnoIssueResultType["activeTicket"]>();
  const classificationSchema = Yup.object({
    classification: Yup.string()
      .oneOf(
        config.classifications.map(({ code }) => code),
        "Selecciona una clasificación válida",
      )
      .required("Selecciona el trámite que vas a realizar"),
  });
  const serviceSchema = Yup.object({
    serviceId: Yup.string().when("classification", {
      is: (classification: string) => {
        const selected = config.classifications.find(
          ({ code }) => code === classification,
        );
        return selected?.requiresServiceSelection !== false;
      },
      then: (schema) => schema.required("Selecciona el servicio que necesitas"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });
  const skipLocation = useRef(false);
  const active = useRef(true);
  const verify = useStoreTurnoRequest((state) => state.verify);
  const submit = useStoreTurnoRequest((state) => state.submit);
  const refreshConfig = useStoreTurnoRequest((state) => state.refreshConfig);
  const clearError = useStoreTurnoRequest((state) => state.clearError);
  const isExistingPatient = useStoreTurnoRequest(
    (state) => state.data.verification?.exists === true,
  );
  const clearVerification = useStoreTurnoRequest(
    (state) => state.clearVerification,
  );
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  const identify = async (
    values: ITurnoRequestForm,
    helpers: FormikHelpers<ITurnoRequestForm>,
  ) => {
    const result = await verify({
      documentNumber: values.documentNumber.trim(),
    });
    if (!result || !active.current) return;
    if (result.activeTurn) {
      setActiveTicket(result.activeTurn);
      return;
    }
    const patient = result.exists ? result.patient : null;
    await helpers.setValues(
      {
        ...values,
        documentTypeId: patient ? String(patient.documentTypeId) : "",
        name: patient?.fullName ?? "",
        phoneNumber: patient?.phoneNumber ?? "",
      },
      false,
    );
    helpers.setTouched({});
    setStep(patient ? 2 : 1);
  };

  const issue = async (
    values: ITurnoRequestForm,
    helpers: FormikHelpers<ITurnoRequestForm>,
  ) => {
    try {
      const classification = config.classifications.find(
        ({ code }) => code === values.classification,
      );
      const requiresService =
        classification?.requiresServiceSelection !== false;
      if (!values.classification || !values.priorityCondition) return;
      if (requiresService && !values.serviceId) return;
      let position: GeolocationPosition | null = null;
      if (!isAtril) {
        const skip = import.meta.env.DEV && skipLocation.current;
        setIsLocating(!skip);
        position = skip ? null : await getLocation();
        if (!active.current) return;
        setIsLocating(false);
      }
      const request: ITurnoRequest = {
        slug,
        ...(requiresService ? { serviceId: Number(values.serviceId) } : {}),
        classification: values.classification,
        documentNumber: values.documentNumber.trim(),
        documentTypeId: Number(values.documentTypeId),
        name: values.name.trim(),
        phoneNumber: values.phoneNumber.trim(),
        priority: getTurnoPriority(values.priorityCondition),
      };
      if (!isAtril) {
        if (position) {
          request.userLatitude = position.coords.latitude;
          request.userLongitude = position.coords.longitude;
        } else {
          request.skipGeolocation = true;
        }
      }
      const result = await submit(request);
      if (!active.current) return;
      if (!result) {
        const errorStatus = useStoreTurnoRequest.getState().errorStatus;
        if (isAtril && errorStatus === 403) {
          onCredentialLost?.();
          return;
        }
        if (errorStatus === 400) {
          const refreshed = await refreshConfig(slug);
          if (!active.current || !refreshed) return;
          if (!isClassificationSelectable(refreshed, values.classification)) {
            await helpers.setValues(
              { ...values, classification: "", serviceId: "" },
              false,
            );
            helpers.setTouched({}, false);
            if (getSelectableClassifications(refreshed).length > 0) {
              setStep(2);
            }
          } else if (
            requiresService &&
            !refreshed.services.some(
              ({ id }) => String(id) === values.serviceId,
            )
          ) {
            await helpers.setFieldValue("serviceId", "", false);
            helpers.setTouched({}, false);
            if (refreshed.services.length > 0) setStep(3);
          }
        }
        return;
      }
      if (result.activeTicket) {
        setActiveTicket(result.activeTicket);
      } else if (isAtril) {
        setIssuedTicket(result.ticket);
      } else {
        const { token, floor, headquarter } = result.ticket;
        navigate(`/turnos/ticket/${encodeURIComponent(token)}`, {
          state: {
            requestSlug: slug,
            headquarterId: headquarter.id,
            issuedFloor: floor,
          },
        });
      }
    } catch (error: unknown) {
      if (active.current) setLocationError(getTurnoError(error));
    } finally {
      if (active.current) setIsLocating(false);
      skipLocation.current = false;
    }
  };

  const formik = useFormik<ITurnoRequestForm>({
    initialValues: {
      documentTypeId: "",
      documentNumber: "",
      name: "",
      phoneNumber: "",
      classification: "",
      serviceId: "",
      priorityCondition: "",
    },
    validationSchema:
      step === 0
        ? identitySchema
        : step === 1
          ? detailsSchema
          : step === 2
            ? classificationSchema
            : step === 3
              ? serviceSchema
              : step === 4
                ? prioritySchema
                : classificationSchema
                    .concat(serviceSchema)
                    .concat(prioritySchema),
    onSubmit: async (values, helpers) => {
      setLocationError(null);
      setActiveTicket(undefined);
      if (step === 0) return identify(values, helpers);
      if (step > 0 && step < 5) {
        clearError();
        helpers.setTouched({});
        const classification = config.classifications.find(
          ({ code }) => code === values.classification,
        );
        const requiresService =
          classification?.requiresServiceSelection !== false;
        setStep((current) =>
          current === 2 && !requiresService ? 4 : current + 1,
        );
        return;
      }
      await issue(values, helpers);
    },
  });

  const selectedClassification = config.classifications.find(
    ({ code }) => code === formik.values.classification,
  );
  const requiresServiceSelection =
    selectedClassification?.requiresServiceSelection !== false;

  const goBack = () => {
    setLocationError(null);
    setActiveTicket(undefined);
    clearError();
    formik.setTouched({});
    setStep((current) => {
      if (current === 4 && !requiresServiceSelection) return 2;
      if (current === 2 && isExistingPatient) return 0;
      return Math.max(0, current - 1);
    });
  };

  const submitWithoutLocation = () => {
    if (isAtril || !import.meta.env.DEV || formik.isSubmitting) return;
    skipLocation.current = true;
    void formik.submitForm();
  };

  const nextPatient = () => {
    setIssuedTicket(null);
    setActiveTicket(undefined);
    setLocationError(null);
    setStep(0);
    formik.resetForm();
    clearVerification();
    void refreshConfig(slug);
  };

  const goToClassification = () => setStep(2);
  const goToService = () => setStep(3);
  const goToPriority = () => setStep(4);

  return {
    formik,
    step,
    requiresServiceSelection,
    goBack,
    goToClassification,
    goToService,
    goToPriority,
    isLocating,
    locationError,
    submitWithoutLocation,
    activeTicket,
    issuedTicket,
    isAtril,
    nextPatient,
    clearVerification: () => {
      setActiveTicket(undefined);
      clearVerification();
    },
  };
};
