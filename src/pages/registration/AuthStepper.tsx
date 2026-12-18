import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { styled } from "@mui/material/styles";
import {
  Box,
  Button,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Typography,
  Paper,
  Stack,
  Checkbox,
  InputAdornment,
  IconButton,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
} from "@mui/material";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import StepConnector, { stepConnectorClasses } from "@mui/material/StepConnector";

import type { StepIconProps } from "@mui/material/StepIcon";
import Check from "@mui/icons-material/Check";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import DescriptionIcon from "@mui/icons-material/Description";

import { loginService, registerService } from "../../api/AuthService";
import type { Login } from "../../interfaces/Login";
import FullScreenLoader from "../../components/full-screen-loading/FullScreenLoading";
import type { Register } from "../../interfaces/Register";
import { HonorMention } from "../../components/honor-mention/HonorMention";
import type { ApiResponse } from "../../interfaces/ApiResponse";
import type { Dayjs } from "dayjs";
import { GenderLabels } from "../../translate/GenderLabels";
import type { Gender } from "../../types/Gender";

// ---- Custom Connector ----
const ColorlibConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: { top: 22 },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    borderRadius: 1,
    backgroundColor: "#eaeaf0",
    ...theme.applyStyles?.("dark", {
      backgroundColor: theme.palette.grey[800],
    }),
  },
  [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
    backgroundImage:
      "linear-gradient(95deg, rgb(242,113,33) 0%,rgb(233,64,87) 50%,rgb(138,35,135) 100%)",
  },
  [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
    backgroundImage:
      "linear-gradient(95deg, rgb(242,113,33) 0%,rgb(233,64,87) 50%,rgb(138,35,135) 100%)",
  },
}));

// ---- Custom Step Icons ----
const ColorlibStepIconRoot = styled("div")<{
  ownerState: { completed?: boolean; active?: boolean };
}>(({ ownerState }) => ({
  backgroundColor: "#ccc",
  zIndex: 1,
  color: "#fff",
  width: 50,
  height: 50,
  display: "flex",
  borderRadius: "50%",
  justifyContent: "center",
  alignItems: "center",
  ...(ownerState.active && {
    backgroundImage:
      "linear-gradient(136deg, rgb(242,113,33) 0%, rgb(233,64,87) 50%, rgb(138,35,135) 100%)",
    boxShadow: "0 4px 10px 0 rgba(0,0,0,.25)",
  }),
  ...(ownerState.completed && {
    backgroundImage:
      "linear-gradient(136deg, rgb(242,113,33) 0%, rgb(233,64,87) 50%, rgb(138,35,135) 100%)",
  }),
}));

function ColorlibStepIcon(props: StepIconProps) {
  const { active, completed, className } = props;

  const icons: { [index: string]: React.ReactElement } = {
    1: <PhoneIphoneIcon />,
    2: <PersonIcon />,
    3: <DescriptionIcon />,
  };

  return (
    <ColorlibStepIconRoot ownerState={{ completed, active }} className={className}>
      {completed ? <Check /> : icons[String(props.icon)]}
    </ColorlibStepIconRoot>
  );
}

// ---- Steps ----
const steps = ["Número de celular", "Registro", "Confirmación"];

export const AuthStepper = () => {

  //Inicializaciones
  const maxChars = 200;
  const navigate = useNavigate();

  // States que interactuan con la interface
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // States que van al backend
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState<Dayjs | null>(null);
  const [description, setDescription] = useState("");
  const [gender, setGender] = useState<Gender | "">("");

  // Checkbox y modal
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [openTerms, setOpenTerms] = useState(false);

  //Handle para volver de step
  const handleBack = () => setActiveStep((prev) => prev - 1);

  //Handle para cambiar el state del password y asi cambiar el icono
  const handleClickShowPassword = () => setShowPassword((show) => !show);

  //Handle para ir al siguiente step
  const handleNext = async () => {
    if (activeStep === 0) {
      //Login
      await handleStepLogin();
    } else if (activeStep === 1) {
      //Register
      await handleStepRegister();
    } else {
      //Next Step
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleStepLogin = async () => {
    setLoading(true);
    const login: Login = { phone, password };
    try {
      const res = await loginService(login);
      if (res.success) {
        localStorage.setItem("userId", JSON.stringify(res.content?.id));
        setTimeout(() => {
          navigate("/matches");
          return;
        }, 1000);
      } else {
        setActiveStep((prev) => prev + 1);
      }
    } catch (err) {
      const error = err as ApiResponse<null>;

      if (error.status === 404) {
        alert("Eres un usuario nuevo? Regístrate!");
        setActiveStep((prev) => prev + 1);
      } else if (error.status === 401) {
        alert(error.message + ": La contraseña es incorrecta");
      } else {
        alert(error.message || "Error inesperado en login");
      }
    } finally {
      setLoading(false);
    }
  }

  const handleStepRegister = async () => {
    try {
      setLoading(true);
      if (!birthdate) {
        alert("Debes ingresar tu fecha de nacimiento");
        return;
      }
      const birthdateString = birthdate.format("YYYY-MM-DD");
      const register: Register = { name, birthdate: birthdateString, description, phone, gender, password };
      const res = await registerService(register);
      if (res.success) {
        setActiveStep((prev) => prev + 1);
        localStorage.setItem("userId", JSON.stringify(res.content?.id));
        setTimeout(() => {
          navigate("/matches");
          setLoading(false);
        }, 1500);
      }
    } catch (err) {
      const error = err as ApiResponse<null>;
      alert(error.message || "Error al registrar");
      setLoading(false);
    }
  }

  return (
    <>
      <FullScreenLoader open={loading} />
      <Box sx={{ width: "100%", p: 4 }}>
        <Stepper
          alternativeLabel
          activeStep={activeStep}
          connector={<ColorlibConnector />}
          sx={{ mb: 4 }}
        >
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel
                sx={{
                  "& .MuiStepLabel-label": { color: "var(--purple-200)" },
                  "& .MuiStepLabel-label.Mui-active": { color: "var(--purple-200)" },
                  "& .MuiStepLabel-label.Mui-completed": { color: "var(--purple-200)" },
                }}
                StepIconComponent={ColorlibStepIcon}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Contenido de cada paso */}
        {activeStep === 0 && (
          <Paper sx={{ p: 3, borderRadius: 3, background: "linear-gradient(135deg, #742774, #3a0ca3)" }}>
            <Typography variant="h6" gutterBottom sx={{ color: "var(--purple-200)" }}>
              Ingresa tu número de celular
            </Typography>
            <TextField
              fullWidth
              label="Número de celular"
              variant="outlined"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              sx={{ mt: 2, input: { color: "white" } }}
              InputLabelProps={{ style: { color: "var(--purple-200)" } }}
            />
            <TextField
              fullWidth
              label="Contraseña"
              variant="outlined"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mt: 2, input: { color: "white" } }}
              InputLabelProps={{ style: { color: "var(--purple-200)" } }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={handleClickShowPassword} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Checkbox de términos */}
            <FormControlLabel
              control={
                <Checkbox
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  sx={{ color: "white" }}
                />
              }
              label={
                <Typography sx={{ color: "white" }} onClick={() => setOpenTerms(true)}>
                  Acepto términos y condiciones
                </Typography>
              }
              sx={{ mt: 2 }}
            />

            <Stack direction="row" spacing={2} mt={3} justifyContent="center">
              {activeStep > 0 && (
                <Button variant="outlined" onClick={handleBack} sx={{ color: "white", borderColor: "white" }}>
                  Atrás
                </Button>
              )}
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={!acceptTerms}
                sx={{
                  backgroundImage:
                    "linear-gradient(136deg, rgb(242,113,33) 0%, rgb(233,64,87) 50%, rgb(138,35,135) 100%)",
                  color: "white",
                  px: 4,
                }}
              >
                Siguiente
              </Button>
            </Stack>

            {/* Mención honorífica */}
            <HonorMention />
          </Paper>
        )}

        {activeStep === 1 && (
          <Paper sx={{ p: 3, borderRadius: 3, background: "linear-gradient(135deg, #742774, #3a0ca3)" }}>
            <Typography variant="h6" gutterBottom sx={{ color: "var(--purple-200)" }}>
              Completa tu registro
            </Typography>
            <Stack spacing={3} mt={2}>
              <TextField
                fullWidth
                label="Nombres"
                value={name}
                onChange={(e) => setName(e.target.value)}
                InputLabelProps={{ style: { color: "var(--purple-200)" } }}
                InputProps={{ style: { color: "white" } }}
              />
              <Box>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Fecha de nacimiento"
                    openTo="year"
                    views={['year', 'month', 'day']}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        variant: "outlined",
                        InputLabelProps: { style: { color: "var(--purple-200)" }, shrink: true },
                        InputProps: { style: { color: "white" } },
                        inputProps: { "aria-label": "fecha de nacimiento" },
                        sx: {
                          "& .MuiInputBase-input": { color: "white" },
                          "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.12)" },
                          "& label": { color: "var(--purple-200)" },
                        },
                      },
                    }}
                    onChange={(newValue: Dayjs | null) => setBirthdate(newValue)}
                    sx={{ width: "100%" }}
                  />
                </LocalizationProvider>
              </Box>
              <TextField
                fullWidth
                label="Descripción"
                multiline
                maxRows={6}
                value={description}
                onChange={(e) => {
                  if (e.target.value.length <= maxChars) setDescription(e.target.value);
                }}
                helperText={`${description.length}/${maxChars} caracteres`}
                InputLabelProps={{ style: { color: "var(--purple-200)" } }}
                InputProps={{ style: { color: "white" } }}
              />
              <InputLabel id="demo-select-small-label" sx={{ color: "white" }}>Género</InputLabel>
              <Select
                labelId="gender-label"
                id="gender-select"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                sx={{
                  color: "white",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(255,255,255,0.12)",
                  },
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      background: "linear-gradient(180deg, var(--purple-800), var(--burgundy-800))",
                      color: "white",
                    },
                  },
                }}
              >
                <MenuItem value="">
                  <em>Seleccione una opción</em>
                </MenuItem>
                {Object.entries(GenderLabels).map(([key, label]) => (
                  <MenuItem key={key} value={key}>
                    {label}
                  </MenuItem>
                ))}
              </Select>
            </Stack>

            <Stack direction="row" spacing={2} mt={3} justifyContent="center">
              {activeStep > 0 && (
                <Button variant="outlined" onClick={handleBack} sx={{ color: "white", borderColor: "white" }}>
                  Atrás
                </Button>
              )}
              <Button
                variant="contained"
                onClick={handleNext}
                sx={{
                  backgroundImage:
                    "linear-gradient(136deg, rgb(242,113,33) 0%, rgb(233,64,87) 50%, rgb(138,35,135) 100%)",
                  color: "white",
                  px: 4,
                }}
              >
                Siguiente
              </Button>
            </Stack>

            {/* Mención honorífica */}
            <HonorMention />
          </Paper>
        )}

        {activeStep === 2 && (
          <Paper sx={{ p: 3, borderRadius: 3, background: "linear-gradient(135deg, #742774, #3a0ca3)" }}>
            <Typography variant="h6" gutterBottom sx={{ color: "var(--purple-200)" }}>
              ¡Registro completo! 🎉
            </Typography>
            <Typography sx={{ color: "var(--purple-200)" }}>Bienvenido, {name}. Ahora puedes ir a Matches.</Typography>

            <Stack direction="row" spacing={2} mt={3} justifyContent="center">
              {activeStep > 0 && (
                <Button variant="outlined" onClick={handleBack} sx={{ color: "white", borderColor: "white" }}>
                  Atrás
                </Button>
              )}
            </Stack>

            {/* Mención honorífica */}
            <HonorMention />
          </Paper>
        )}
        {/* Modal de términos y condiciones */}
        <Dialog
          open={openTerms}
          onClose={() => setOpenTerms(false)}
          fullWidth
          maxWidth="md"
          aria-labelledby="responsive-dialog-title"
          slots={{ paper: Paper }}
          scroll="paper" // 👈 habilita scroll en el contenido
          slotProps={{
            paper: {
              sx: {
                background: "linear-gradient(135deg, #4b002d, #3b005e)",
                color: "var(--color-card-foreground)",
                borderRadius: "20px",
                boxShadow: "0px 8px 30px rgba(0,0,0,0.5)",
                p: 2,
                transition: "all 0.3s ease-in-out",
                maxHeight: "70vh", // o "80vh"
                overflowY: "auto",
              },
            },
          }}>
          <DialogTitle sx={{ color: "white" }}>Términos y Condiciones</DialogTitle>
          <DialogContent dividers>
            <Typography variant="body1" sx={{ color: "white" }}>
              TÉRMINOS Y CONDICIONES Y POLÍTICA DE TRATAMIENTO DE DATOS PERSONALES
              PARTES <br/>
              El presente documento establece los términos y condiciones (en adelante, los “Términos”) bajo los cuales [Nombre de la Plataforma/Empresa] (en adelante, “la Plataforma”, “nosotros” o “Responsable del Tratamiento”) presta el servicio de emparejamiento (match) entre usuarios. El uso de la Plataforma por parte de la persona natural (en adelante, “el Usuario” o “Titular”) implica la aceptación plena y sin reservas de estos Términos.<br/><br/>

              OBJETO Y FINALIDAD DEL TRATAMIENTO
              Los datos personales que el Usuario suministre —incluyendo, entre otros, nombre, número de teléfono, fecha de nacimiento, género, descripción personal y fotografías— serán recolectados y tratados con la finalidad principal de permitir la creación y gestión del perfil del Usuario y realizar procesos de matching y comunicación entre usuarios para facilitar encuentros, interacciones y funcionalidades propias del servicio. Asimismo, los datos podrán ser utilizados para mejorar la experiencia de usuario, moderación de contenido, prevención de fraudes y cumplimiento de obligaciones legales. El tratamiento será realizado con su autorización, en los términos establecidos por la Ley 1581 de 2012 y su reglamentación.
              Función Pública<br/><br/>

              BASE LEGAL Y CONSENTIMIENTO
              El tratamiento de los datos personales se efectuará con base en el consentimiento previo, expreso e informado del Titular. Al aceptar estos Términos y confirmar el registro en la Plataforma, el Usuario otorga su consentimiento para el tratamiento de sus datos personales para las finalidades descritas en el numeral 2. El Usuario podrá retirar su consentimiento en cualquier momento, sin que ello afecte la licitud del tratamiento basado en el consentimiento previo a su retiro, conforme a la normativa vigente.
              Función Pública<br/><br/>

              DATOS SENSIBLES Y PROHIBICIONES
              Si bien la Plataforma solicita datos personales ordinarios (nombre, teléfono, fecha de nacimiento, género, descripción y fotos), el Usuario se obliga a no suministrar datos sensibles o especiales (por ejemplo: datos raciales o étnicos, orientación sexual explícita como categoría sensible tratada por algunas interpretaciones, datos de salud muy específicos, creencias religiosas, afiliación política, biométricos sensibles no necesarios, etc.). En caso de que, por error, el Titular comparta datos sensibles, deberá solicitarnos su supresión y corrección de inmediato. El tratamiento de datos sensibles requerirá siempre un consentimiento adicional y, cuando la ley lo exija, cumplimiento de requisitos adicionales.
              Función Pública <br/><br/>

              MENORES DE EDAD
              La Plataforma está dirigida exclusivamente a personas mayores de edad según la legislación colombiana (18 años o más). El Usuario declara y garantiza, al registrarse, que es mayor de edad. En caso de que se detecte que un menor de edad ha utilizado la Plataforma, nos reservamos el derecho de suspender o eliminar el perfil y avisar a las autoridades correspondientes. El Responsable no asumirá responsabilidad por la declaración falsa de edad por parte del Usuario.
              Función Pública<br/><br/>

              RETENCIÓN Y SUPRESIÓN DE DATOS
              Los datos personales serán conservados por el tiempo necesario para cumplir con las finalidades para las cuales fueron recolectados, y en todo caso durante los plazos legales aplicables. Cuando el Usuario solicite la supresión de sus datos, dichos datos serán eliminados o bloqueados conforme a lo previsto por la ley, salvo la obligación de conservación por motivos legales, judiciales o contractuales. Procederá la supresión salvo cuando exista un deber legal de conservar la información.
              Función Pública<br/><br/>

              TRANSFERENCIAS Y CESIONES DE DATOS
              La Plataforma podrá compartir datos personales con proveedores, contratistas o aliados necesarios para prestar el servicio (por ejemplo: servicios de hosting, notificaciones, procesamiento de pagos y moderación), siempre bajo contratos que obliguen al encargado a tratar los datos conforme a la normativa colombiana. Salvo lo anterior, no se cederán datos personales a terceros sin el consentimiento previo y expreso del Titular, excepto en los casos permitidos por la ley o por orden judicial. Si se prevén transferencias internacionales, se informará al Titular y se adoptarán las medidas razonables de protección.
              habeasdata.todoenuno.net.co<br/><br/>

              MEDIDAS DE SEGURIDAD
              La Plataforma adopta medidas técnicas, administrativas y organizativas razonables para proteger los datos personales contra pérdida, acceso no autorizado, divulgación, alteración o destrucción. No obstante, el Usuario reconoce que ninguna medida es infalible; por tanto, la Plataforma no garantiza la absoluta seguridad de la información y estará exenta de responsabilidad cuando el acceso o la divulgación se produzcan por causas ajenas a la diligencia debida, salvo en casos de dolo o negligencia grave. Para proteger su información, el Usuario se compromete a mantener en confidencialidad sus credenciales y a notificar cualquier uso no autorizado.
              habeasdata.todoenuno.net.co<br/><br/>

              USO DE IMÁGENES Y CONTENIDO PÚBLICO
              Al subir fotografías o contenido al perfil, el Usuario concede a la Plataforma una licencia no exclusiva, mundial y por el tiempo necesario para el cumplimiento de las finalidades de la aplicación (incluido mostrar el perfil a otros Usuarios, procesar coincidencias y moderación). El Usuario declara que posee los derechos sobre las imágenes que publica y que éstas no vulneran derechos de terceros. La Plataforma podrá retirar cualquier contenido que infrinja derechos de terceros, incluya material ofensivo o viole estos Términos. habeasdata.todoenuno.net.co<br/><br/>

              DERECHOS DEL TITULAR (HÁBEAS DATA)
              El Titular podrá en todo momento ejercer los derechos de acceso, actualización, rectificación, supresión, revocatoria del consentimiento y oposición, así como presentar consultas o reclamos frente al tratamiento de sus datos, en los términos de la Ley 1581 de 2012 y su reglamentación. Para tal fin, podrá enviar una solicitud a la dirección de contacto indicada en el numeral 12, aportando la información necesaria para identificar al Titular y describir la solicitud. Responderemos conforme a los plazos y procedimientos legales. Si no está satisfecho con la respuesta, el Titular podrá acudir a la Superintendencia de Industria y Comercio (o la autoridad competente) para presentar la respectiva queja.
              Función Pública<br/><br/>

              RESPONSABILIDADES DEL USUARIO
              El Usuario se obliga a proporcionar información veraz, exacta y actualizada. El uso de identidades falsas, imágenes ajenas o información que busque engañar a otros Usuarios está prohibido y podrá resultar en la suspensión o eliminación del perfil. El Usuario será responsable por cualquier daño o perjuicio que cause a terceros por incumplimiento de estas obligaciones.<br/><br/>

              CONTACTO Y OFICIAL DE PROTECCIÓN DE DATOS (DPO)
              Para ejercer sus derechos o presentar consultas o reclamos sobre el tratamiento de datos personales, el Titular podrá comunicarse con:
              [Nombre de la Empresa / Responsable]
              Correo electrónico: [dpo@ejemplo.com
              ]
              Dirección: [Dirección física si aplica]
              Teléfono: [Número de contacto]
              Las solicitudes deberán incluir: nombre completo, documento de identidad, descripción clara de la solicitud y prueba de identidad. Responderemos en los términos legales aplicables.
              Función Pública<br/><br/>

              MODIFICACIONES A LOS TÉRMINOS
              La Plataforma se reserva el derecho de modificar estos Términos por razones operativas, legales o de seguridad. Cualquier cambio será notificado con la antelación razonable o mediante publicación en la Plataforma. El uso continuado después de la modificación constituirá aceptación de la nueva versión.<br/><br/>

              EXONERACIÓN DE RESPONSABILIDAD Y LÍMITES
              La Plataforma no garantiza coincidencias, resultados específicos ni la conducta de otros Usuarios. Queda bajo responsabilidad del Usuario verificar la información que otros compartan y actuar con prudencia en interacciones y encuentros. En la medida permitida por la ley, la Plataforma no será responsable por daños indirectos, lucro cesante o perjuicios derivados del uso del servicio, salvo en casos de dolo o negligencia grave comprobada.<br/><br/>

              LEY APLICABLE Y JURISDICCIÓN
              Estos Términos se rigen por las leyes de la República de Colombia, en especial por la Ley 1581 de 2012 y su reglamentación (Decreto 1377 de 2013), y cualquier controversia se someterá a la jurisdicción de los tribunales competentes en Colombia.
              Función Pública<br/><br/>

              ACEPTACIÓN
              Al registrarse y usar la Plataforma, el Usuario declara que ha leído, entendido y aceptado estos Términos y la Política de Tratamiento de Datos Personales.<br/><br/>
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenTerms(false)} sx={{ color: "white" }}>Cerrar</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
};
