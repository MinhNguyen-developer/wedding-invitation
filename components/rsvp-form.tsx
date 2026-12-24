"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { PrimaryButton, SectionEyebrow, TextArea, TextInput } from "./ui";
import {
  rsvpRequestSchema,
  type RsvpRequest,
  type RsvpResponse,
} from "@/lib/rsvp-schema";
import { getWeddingCalendarLink } from "@/lib/wedding-calendar";
import { weddingContent } from "@/lib/wedding-content";

export function RsvpForm({
  initialGuestName = "",
}: {
  initialGuestName?: string;
}) {
  const [result, setResult] = useState<
    | (RsvpResponse & { calendar?: ReturnType<typeof getWeddingCalendarLink> })
    | null
  >(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RsvpRequest>({
    resolver: zodResolver(rsvpRequestSchema),
    defaultValues: {
      guestName: initialGuestName,
      invitedBy: "",
      attendanceStatus: "attending",
      attendeeCount: 1,
      message: "",
      website: "",
    },
  });
  const attendanceStatus = watch("attendanceStatus");
  const attendanceField = register("attendanceStatus");
  const invitedByError = errors.invitedBy?.message;

  async function onSubmit(values: RsvpRequest) {
    setResult(null);
    const attending = values.attendanceStatus === "attending";
    let reply: RsvpResponse;

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          attendeeCount: attending ? values.attendeeCount : 0,
        }),
      });
      const body = (await response.json()) as RsvpResponse;
      reply = { ...body, ok: response.ok && body.ok };
    } catch {
      setResult({
        ok: false,
        message:
          "Chưa gửi được phản hồi. Bạn hãy kiểm tra kết nối rồi thử lại nhé.",
      });
      return;
    }

    const calendar =
      reply.ok && attending
        ? getWeddingCalendarLink(navigator.userAgent)
        : undefined;
    setResult({ ...reply, calendar });
    if (!reply.ok) return;

    reset({
      guestName: initialGuestName,
      invitedBy: "",
      attendanceStatus: "attending",
      attendeeCount: 1,
      message: "",
      website: "",
    });

    if (calendar?.autoOpen) {
      try {
        window.location.assign(calendar.href);
      } catch {
        // The calendar link is still available if navigation is blocked.
      }
    }
  }

  return (
    <section id="rsvp" className="rsvp-section" aria-labelledby="rsvp-title">
      <div className="section-shell rsvp-layout">
        <div className="rsvp-intro">
          <SectionEyebrow>Xác nhận tham dự</SectionEyebrow>
          <h2 id="rsvp-title" className="section-title" data-text-motion="up">
            Hẹn quý khách
            <br />
            <em>trong ngày vui.</em>
          </h2>
          <p className="section-copy" data-text-motion="up">
            Sự xác nhận của {initialGuestName || "quý khách"} giúp gia đình hai
            bên chuẩn bị tiếp đón thêm chu đáo.
          </p>
        </div>

        <form
          className="rsvp-form"
          aria-label="Xác nhận tham dự tiệc cưới"
          onSubmit={handleSubmit(onSubmit)}
          aria-busy={isSubmitting}
        >
          <input
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
            {...register("website")}
          />

          <TextInput
            label="Tên của quý khách"
            placeholder="Nguyễn Văn A"
            autoComplete="name"
            error={errors.guestName?.message}
            {...register("guestName")}
          />

          <div className="field-label">
            <label htmlFor="invitedBy">
              Quý khách là khách mời của gia đình:
            </label>
            <div className="rsvp-family-select-wrap">
              <select
                id="invitedBy"
                className="form-control rsvp-family-select"
                aria-invalid={Boolean(invitedByError)}
                aria-describedby={
                  invitedByError
                    ? "invitedBy-help invitedBy-error"
                    : "invitedBy-help"
                }
                {...register("invitedBy")}
              >
                <option value="">Chọn gia đình</option>
                {weddingContent.families.map(({ label }) => (
                  <option key={label} value={label}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </div>
            <span id="invitedBy-help" className="field-helper">
              Không bắt buộc
            </span>
            {invitedByError ? (
              <p id="invitedBy-error" role="alert" className="field-error">
                {invitedByError}
              </p>
            ) : null}
          </div>

          <fieldset
            className="grid gap-3"
            aria-describedby={
              errors.attendanceStatus ? "attendance-status-error" : undefined
            }
          >
            <legend className="text-sm font-semibold text-ink">
              Quý khách sẽ tham dự chứ?
            </legend>
            <div className="attendance-options">
              <label className="attendance-option">
                <input
                  type="radio"
                  value="attending"
                  className="size-4 shrink-0 accent-rosewood"
                  {...attendanceField}
                  onChange={(event) => {
                    void attendanceField.onChange(event);
                    setValue("attendeeCount", 1, { shouldValidate: true });
                  }}
                />
                <span className="text-sm font-medium leading-5 text-ink">
                  Có, tôi sẽ tham dự
                </span>
              </label>
              <label className="attendance-option">
                <input
                  type="radio"
                  value="not_attending"
                  className="size-4 shrink-0 accent-rosewood"
                  {...attendanceField}
                  onChange={(event) => {
                    void attendanceField.onChange(event);
                    setValue("attendeeCount", 0, { shouldValidate: true });
                  }}
                />
                <span className="text-sm font-medium leading-5 text-ink">
                  Rất tiếc, tôi không thể tham dự
                </span>
              </label>
            </div>
            {errors.attendanceStatus?.message ? (
              <p
                id="attendance-status-error"
                role="alert"
                className="field-error"
              >
                {errors.attendanceStatus.message}
              </p>
            ) : null}
          </fieldset>

          {attendanceStatus === "attending" ? (
            <Controller
              control={control}
              name="attendeeCount"
              render={({ field }) => (
                <TextInput
                  label="Số lượng người đi cùng"
                  helperText="Không tính quý khách."
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={weddingContent.attendeeLimit - 1}
                  error={errors.attendeeCount?.message}
                  {...field}
                  value={Number.isNaN(field.value) ? "" : field.value - 1}
                  onChange={(event) =>
                    field.onChange(event.target.valueAsNumber + 1)
                  }
                />
              )}
            />
          ) : null}

          <TextArea
            label="Lời nhắn yêu thương tới cô dâu & chú rể"
            placeholder="Gửi đôi lời chúc đến Minh và Hà..."
            helperText="Không bắt buộc"
            error={errors.message?.message}
            {...register("message")}
          />

          {result ? (
            <div
              role={result.ok ? "status" : "alert"}
              aria-live={result.ok ? "polite" : undefined}
              className={`form-feedback ${result.ok ? "form-feedback-success" : "form-feedback-error"}`}
            >
              {result.ok ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
              ) : (
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
              )}
              <span>{result.message}</span>
            </div>
          ) : null}

          {result?.calendar ? (
            <div role="group" aria-labelledby="rsvp-calendar-title">
              <p
                id="rsvp-calendar-title"
                className="text-sm font-semibold text-ink"
              >
                Thêm vào lịch
              </p>
              <a
                href={result.calendar.href}
                className="text-link"
                target={result.calendar.external ? "_blank" : undefined}
                rel={
                  result.calendar.external ? "noopener noreferrer" : undefined
                }
              >
                {result.calendar.label}
              </a>
            </div>
          ) : null}

          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang gửi phản hồi..." : "Gửi phản hồi"}
          </PrimaryButton>
        </form>
      </div>
    </section>
  );
}
