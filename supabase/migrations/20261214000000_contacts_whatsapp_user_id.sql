-- Some WhatsApp users message a business through Meta's "username" privacy
-- feature, which never reveals a phone number: Meta sends a persistent
-- business-scoped user id (and a @username) instead. contacts.phone was
-- NOT NULL + the sole identity key, so those inbound messages had nothing
-- reliable to key the contact on and the webhook silently dropped them.
ALTER TABLE contacts ALTER COLUMN phone DROP NOT NULL;
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS whatsapp_user_id TEXT;
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS whatsapp_username TEXT;

ALTER TABLE contacts
  ADD CONSTRAINT uq_contacts_workspace_wa_user_id UNIQUE (workspace_id, whatsapp_user_id);

-- A contact must be reachable by at least one identity.
ALTER TABLE contacts
  ADD CONSTRAINT chk_contacts_identity CHECK (phone IS NOT NULL OR whatsapp_user_id IS NOT NULL);
