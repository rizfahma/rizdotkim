-- Historical comments and owner replies may have no email. New guest entries may not.
ALTER TABLE comments ADD COLUMN email TEXT;
ALTER TABLE comments ADD COLUMN newsletter_opt_in INTEGER NOT NULL DEFAULT 0 CHECK(newsletter_opt_in IN (0,1));
ALTER TABLE comments ADD COLUMN newsletter_consented_at INTEGER;
ALTER TABLE comments ADD COLUMN email_notice_version TEXT;
CREATE INDEX comments_newsletter_contacts ON comments(email,newsletter_opt_in) WHERE email IS NOT NULL;
CREATE TRIGGER comments_guest_email_required BEFORE INSERT ON comments
WHEN NEW.is_author=0 AND (NEW.email IS NULL OR length(NEW.email)>254 OR instr(NEW.email,'@')<2 OR instr(NEW.email,char(10))>0 OR instr(NEW.email,char(13))>0)
BEGIN SELECT RAISE(ABORT,'Guest email is required'); END;
