import { eventEmitter } from "../eventEmmiter.js";
import { sendEventToRole, sendEventToUser } from "../events.controller.js";
import { sendMail } from "../../utils/mail.service.js";

export const NecesidadListeners = () => {
  eventEmitter.on("necesidad.created", (necesidad) => {
    console.log("Nueva necesidad de capacitación creada:", necesidad);

    sendEventToRole(
      "administrador",
      "necesidad.created",
      necesidad.necesidadid,
    );

    // sendMail()
  });
};
