<script setup>
import "@esri/calcite-components/components/calcite-action";
import "@esri/calcite-components/components/calcite-button";
import "@esri/calcite-components/components/calcite-dialog";
import { ref, useId, useTemplateRef } from "vue";
import { useContactSubmission } from "../composables/useContactSubmission.js";

const formId = useId();
const trigger = useTemplateRef("trigger");
const emailInput = useTemplateRef("emailInput");
const messageInput = useTemplateRef("messageInput");
const open = ref(false);
const email = ref("");
const message = ref("");
const emailError = ref("");
const messageError = ref("");
const { status, send } = useContactSubmission();

function closeDialog() {
  open.value = false;
  void trigger.value?.setFocus();
}

async function submit() {
  if (status.value === "sending") return;

  emailError.value = !email.value || emailInput.value.validity.typeMismatch
    ? "Enter a valid email address."
    : "";
  messageError.value = message.value ? "" : "Enter a message.";
  if (emailError.value || messageError.value) {
    status.value = "";
    (emailError.value ? emailInput : messageInput).value.focus();
    return;
  }

  if (await send(email.value, message.value)) {
    email.value = "";
    message.value = "";
  }
}
</script>

<template>
  <calcite-action
    slot="bottom-right"
    ref="trigger"
    icon="envelope"
    text="Contact Me"
    aria-haspopup="dialog"
    @click="open = true"
  ></calcite-action>

  <Teleport to="body">
    <calcite-dialog :open="open" heading="Contact Me" modal @calciteDialogClose.self="closeDialog">
      <form :id="formId" novalidate @submit.prevent="submit">
        <label :for="`${formId}-email`">Your Email Address</label>
        <input
          :id="`${formId}-email`"
          ref="emailInput"
          v-model.trim="email"
          type="email"
          name="FromEmail"
          autocomplete="email"
          placeholder="Email Address"
          required
          :disabled="status === 'sending'"
          :aria-invalid="!!emailError"
          :aria-describedby="emailError ? `${formId}-email-error` : undefined"
          @input="emailError = ''"
        />
        <p v-if="emailError" :id="`${formId}-email-error`" class="field-error">{{ emailError }}</p>

        <label :for="`${formId}-message`">Message</label>
        <textarea
          :id="`${formId}-message`"
          ref="messageInput"
          v-model.trim="message"
          name="Message"
          rows="5"
          placeholder="Message"
          required
          :disabled="status === 'sending'"
          :aria-invalid="!!messageError"
          :aria-describedby="messageError ? `${formId}-message-error` : undefined"
          @input="messageError = ''"
        ></textarea>
        <p v-if="messageError" :id="`${formId}-message-error`" class="field-error">{{ messageError }}</p>
      </form>

      <p role="status">
        <template v-if="status === 'sending'">Sending message…</template>
        <template v-else-if="status === 'success'">Email sent successfully!</template>
      </p>
      <p v-if="status === 'error'" class="field-error" role="alert">
        Failed to send email. Please try again.
      </p>
      <p v-else-if="status === 'unconfirmed'" class="field-error" role="alert">
        The email service did not respond in time. Delivery could not be confirmed.
      </p>

      <calcite-button
        slot="footer-end"
        :form="formId"
        type="submit"
        :disabled="status === 'sending'"
      >Send</calcite-button>
    </calcite-dialog>
  </Teleport>
</template>

<style scoped>
form {
  display: grid;
  gap: 0.5rem;
}

label {
  margin-top: 0.5rem;
  font-weight: 600;
}

input,
textarea {
  box-sizing: border-box;
  inline-size: 100%;
  padding: 0.5rem;
  border: 1px solid var(--calcite-color-border-input, #767676);
  background: var(--calcite-color-foreground-1, white);
  color: var(--calcite-color-text-1, #222);
  font: inherit;
  font-size: 1rem;
}

textarea {
  resize: vertical;
}

.field-error {
  margin: 0;
  color: var(--calcite-color-status-danger, #b30000);
}

p[role="status"]:empty {
  margin: 0;
}
</style>
