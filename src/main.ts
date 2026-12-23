import app from "./app";
import { connectDB } from "./Config/connectDB";
import { intakeUseCases } from "./UseCases/Intake.UseCase";
import { sendOverdueAlerts } from "./UseCases/OverdueAlert.UseCase";
import { sendActivityReminders } from "./UseCases/Reminder.UseCase";

const port = Number(process.env.PORT) || 3001;
const checkSeconds = Number(process.env.OVERDUE_CHECK_SECONDS) || 60;

let checking = false;

async function checkOverdue() {
  if (checking) return;
  checking = true;
  try {
    await intakeUseCases.processOverdue();
    await sendOverdueAlerts();
  } catch (error) {
    console.error("No se pudieron revisar las tomas vencidas", error);
  }
  try {
    await sendActivityReminders();
  } catch (error) {
    console.error("No se pudieron enviar los recordatorios", error);
  } finally {
    checking = false;
  }
}
async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`Server corriendo en el puerto ${port}`);
  });
  checkOverdue();
  setInterval(checkOverdue, checkSeconds * 1000);
}

startServer().catch((error) => {
  console.error("No se pudo iniciar el servidor", error);
  process.exit(1);
});