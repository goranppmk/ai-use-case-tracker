// auth-js 2.120 predates the TS 6 DOM JSON signature for largeBlob.
// Refine only its unused WebAuthn serialization overload. Keep full library checks.
import '@supabase/auth-js/dist/module/lib/webauthn.dom'
declare module '@supabase/auth-js/dist/module/lib/webauthn.dom' {
  interface PublicKeyCredentialFuture<T extends PublicKeyCredentialJSON = PublicKeyCredentialJSON> {
    toJSON(): T & ReturnType<PublicKeyCredential['toJSON']>
  }
}
