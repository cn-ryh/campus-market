"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  getErrorMessage,
  isRequestCanceled,
} from "@/lib/api-client";

import { getPayment } from "./api";
import {
  PAYMENT_MAX_POLL_ATTEMPTS,
  PAYMENT_POLL_INTERVAL_MS,
} from "./constants";
import type { Payment } from "./types";

export type PaymentPollingStatus =
  | "idle"
  | "processing"
  | "paid"
  | "timeout"
  | "error";

interface PaymentPollingState {
  status: PaymentPollingStatus;
  payment: Payment | null;
  message: string | null;
}

const INITIAL_STATE: PaymentPollingState = {
  status: "idle",
  payment: null,
  message: null,
};

export function usePaymentPolling() {
  const [state, setState] = useState<PaymentPollingState>(INITIAL_STATE);
  const mountedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const abortActiveRequest = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      clearTimer();
      abortActiveRequest();
    };
  }, [abortActiveRequest, clearTimer]);

  const stopPolling = useCallback(() => {
    clearTimer();
    abortActiveRequest();
  }, [abortActiveRequest, clearTimer]);

  const reset = useCallback(() => {
    stopPolling();
    setState(INITIAL_STATE);
  }, [stopPolling]);

  const startPolling = useCallback(
    (paymentId: string) => {
      stopPolling();
      let attempts = 0;

      setState({ status: "processing", payment: null, message: null });

      async function poll() {
        if (!mountedRef.current) {
          return;
        }

        if (attempts >= PAYMENT_MAX_POLL_ATTEMPTS) {
          setState((current) => ({
            ...current,
            status: "timeout",
            message: "支付状态未确认，请稍后在订单列表查看",
          }));
          return;
        }

        attempts += 1;
        const controller = new AbortController();
        controllerRef.current = controller;

        try {
          const payment = await getPayment(paymentId, controller.signal);

          if (!mountedRef.current) {
            return;
          }

          if (payment.status === "paid") {
            setState({ status: "paid", payment, message: null });
            return;
          }

          setState({ status: "processing", payment, message: null });

          if (attempts >= PAYMENT_MAX_POLL_ATTEMPTS) {
            setState((current) => ({
              ...current,
              status: "timeout",
              message: "支付状态未确认，请稍后在订单列表查看",
            }));
            return;
          }

          timerRef.current = setTimeout(() => {
            void poll();
          }, PAYMENT_POLL_INTERVAL_MS);
        } catch (error) {
          if (
            !mountedRef.current ||
            controller.signal.aborted ||
            isRequestCanceled(error)
          ) {
            return;
          }

          setState((current) => ({
            ...current,
            status: "error",
            message: getErrorMessage(error),
          }));
        }
      }

      void poll();
    },
    [stopPolling],
  );

  return {
    ...state,
    isPolling: state.status === "processing",
    startPolling,
    stopPolling,
    reset,
  };
}
