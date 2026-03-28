import { io } from "socket.io-client";
import { getConfig } from "./api";
import { socketPayloadToTransaction } from "../utils/transactions";

let socketInstance = null;

export async function connectSocket() {
  if (socketInstance) return socketInstance;

  const config = await getConfig();
  const url = config.socketUrl || "https://bankfraud.loophole.site";
  const path = config.socketPath || "/socket.io";

  socketInstance = io(url, { path });

  return socketInstance;
}

/**
 * Écoute transaction:scored et premium:fraud-alert.
 * Chaque handler reçoit une transaction normalisée (ou null si payload invalide).
 */
export async function subscribeToFraudSocket(handlers = {}) {
  const socket = await connectSocket();

  const onScored = (payload) => {
    const tx = socketPayloadToTransaction(payload);
    if (handlers.onTransactionScored) handlers.onTransactionScored(tx, payload);
  };

  const onPremium = (payload) => {
    const tx = socketPayloadToTransaction(payload);
    if (handlers.onPremiumFraudAlert) handlers.onPremiumFraudAlert(tx, payload);
  };

  socket.on("transaction:scored", onScored);
  socket.on("premium:fraud-alert", onPremium);

  return () => {
    socket.off("transaction:scored", onScored);
    socket.off("premium:fraud-alert", onPremium);
  };
}

/** Compat : une seule callback pour scored + premium (liste transactions dashboard). */
export async function subscribeToTransactions(onUpdate) {
  return subscribeToFraudSocket({
    onTransactionScored: (tx) => {
      if (typeof onUpdate === "function") onUpdate(tx);
    },
    onPremiumFraudAlert: (tx) => {
      if (typeof onUpdate === "function") onUpdate(tx);
    },
  });
}
