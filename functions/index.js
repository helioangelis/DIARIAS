'use strict';

/* ══ Apont.AI — Cloud Function de registro de segurança (item 10) ══
   Grava eventos de login falho no Firestore com privilégio de servidor.
   Não recebe senha nem e-mail — só o código do erro do Firebase Auth.        */

const functions = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

exports.registrarEventoSeguranca = functions
  .setGlobalOptions({ invoker: 'public' })
  .onCall(async (request) => {
    const dados = request.data || {};
    if (dados.tipo !== 'login_falhou') {
      throw new functions.HttpsError('invalid-argument', 'tipo invalido');
    }
    const bruto = String(dados.codigo || 'desconhecido').slice(0, 80);
    const permitidos = [
      'auth/invalid-email','auth/user-not-found','auth/wrong-password',
      'auth/invalid-credential','auth/email-already-in-use','auth/weak-password',
      'auth/too-many-requests','auth/network-request-failed','auth/operation-not-allowed',
      'desconhecido'
    ];
    const codigo = permitidos.includes(bruto) ? bruto : 'outro';
    await db.collection('seguranca_eventos_anon').doc().set({
      tipo: 'login_falhou',
      codigo: codigo,
      hora: admin.firestore.FieldValue.serverTimestamp()
    });
    return { ok: true };
  });
