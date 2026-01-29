/**
 * Firebase設定ファイル
 * 
 * ※ 実際のプロジェクト設定を入力してください
 * Firebase Console → プロジェクト設定 → マイアプリ → SDK設定
 */

// あなたの設定情報
const firebaseConfig = {
    apiKey: "AIzaSyDAElNqBcLjkNAfJnPH47L2Sh4epkuxd6M",
    authDomain: "my-study-tracker-98749.firebaseapp.com",
    projectId: "my-study-tracker-98749",
    storageBucket: "my-study-tracker-98749.firebasestorage.app",
    messagingSenderId: "20419768225",
    appId: "1:20419768225:web:dd33140806836b2bdea5e0",
    measurementId: "G-17Q588WDQ8"
};

// Firebaseが有効かどうかのフラグ
const FIREBASE_ENABLED = firebaseConfig.apiKey !== "YOUR_API_KEY";

// Firebase初期化（設定が有効な場合のみ）
let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;

async function initializeFirebase() {
    if (!FIREBASE_ENABLED) {
        console.log('[Firebase] 設定が未完了のため、ローカルモードで動作します');
        return false;
    }

    try {
        // Firebase SDKが読み込まれているか確認
        if (typeof firebase === 'undefined') {
            console.error('[Firebase] SDKが読み込まれていません');
            return false;
        }

        firebaseApp = firebase.initializeApp(firebaseConfig);
        firebaseAuth = firebase.auth();
        firebaseDb = firebase.firestore();

        // オフライン永続化を有効化
        await firebaseDb.enablePersistence({ synchronizeTabs: true })
            .catch((err) => {
                if (err.code === 'failed-precondition') {
                    console.warn('[Firestore] 複数タブでの永続化は無効');
                } else if (err.code === 'unimplemented') {
                    console.warn('[Firestore] このブラウザは永続化非対応');
                }
            });

        console.log('[Firebase] 初期化完了');
        return true;
    } catch (error) {
        console.error('[Firebase] 初期化エラー:', error);
        return false;
    }
}

// エクスポート
window.firebaseConfig = {
    FIREBASE_ENABLED,
    initializeFirebase,
    getAuth: () => firebaseAuth,
    getDb: () => firebaseDb
};
