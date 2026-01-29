/**
 * 認証モジュール - 学習管理ポモドーロ
 * ログイン/ログアウト/新規登録
 */

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isGuest = true;
        this.listeners = [];
    }

    /**
     * 初期化
     */
    async init() {
        if (!window.firebaseConfig?.FIREBASE_ENABLED) {
            console.log('[Auth] ゲストモードで動作');
            this.isGuest = true;
            this.notifyListeners();
            return;
        }

        const auth = window.firebaseConfig.getAuth();
        if (!auth) return;

        // 認証状態の監視
        auth.onAuthStateChanged((user) => {
            this.currentUser = user;
            this.isGuest = !user;
            console.log('[Auth] 状態変更:', user ? user.email : 'ゲスト');
            this.notifyListeners();
        });
    }

    /**
     * メール・パスワードで新規登録
     */
    async signUp(email, password) {
        if (!window.firebaseConfig?.FIREBASE_ENABLED) {
            throw new Error('Firebase未設定');
        }

        const auth = window.firebaseConfig.getAuth();
        try {
            const result = await auth.createUserWithEmailAndPassword(email, password);
            console.log('[Auth] 新規登録成功:', result.user.email);
            return { success: true, user: result.user };
        } catch (error) {
            console.error('[Auth] 新規登録エラー:', error);
            return { success: false, error: this.getErrorMessage(error.code) };
        }
    }

    /**
     * メール・パスワードでログイン
     */
    async signIn(email, password) {
        if (!window.firebaseConfig?.FIREBASE_ENABLED) {
            throw new Error('Firebase未設定');
        }

        const auth = window.firebaseConfig.getAuth();
        try {
            const result = await auth.signInWithEmailAndPassword(email, password);
            console.log('[Auth] ログイン成功:', result.user.email);
            return { success: true, user: result.user };
        } catch (error) {
            console.error('[Auth] ログインエラー:', error);
            return { success: false, error: this.getErrorMessage(error.code) };
        }
    }

    /**
     * Googleログイン
     */
    async signInWithGoogle() {
        if (!window.firebaseConfig?.FIREBASE_ENABLED) {
            throw new Error('Firebase未設定');
        }

        const auth = window.firebaseConfig.getAuth();
        const provider = new firebase.auth.GoogleAuthProvider();

        try {
            const result = await auth.signInWithPopup(provider);
            console.log('[Auth] Googleログイン成功:', result.user.email);
            return { success: true, user: result.user };
        } catch (error) {
            console.error('[Auth] Googleログインエラー:', error);
            return { success: false, error: this.getErrorMessage(error.code) };
        }
    }

    /**
     * ログアウト
     */
    async signOut() {
        if (!window.firebaseConfig?.FIREBASE_ENABLED) {
            return { success: true };
        }

        const auth = window.firebaseConfig.getAuth();
        try {
            await auth.signOut();
            console.log('[Auth] ログアウト成功');
            return { success: true };
        } catch (error) {
            console.error('[Auth] ログアウトエラー:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * リスナー登録
     */
    onAuthStateChanged(callback) {
        this.listeners.push(callback);
        // 現在の状態を即座に通知
        callback(this.currentUser, this.isGuest);
    }

    /**
     * リスナーに通知
     */
    notifyListeners() {
        this.listeners.forEach(callback => callback(this.currentUser, this.isGuest));
    }

    /**
     * エラーメッセージ変換
     */
    getErrorMessage(code) {
        const messages = {
            'auth/email-already-in-use': 'このメールアドレスは既に登録されています',
            'auth/invalid-email': 'メールアドレスの形式が正しくありません',
            'auth/operation-not-allowed': 'この認証方法は無効です',
            'auth/weak-password': 'パスワードは6文字以上にしてください',
            'auth/user-disabled': 'このアカウントは無効化されています',
            'auth/user-not-found': 'ユーザーが見つかりません',
            'auth/wrong-password': 'パスワードが間違っています',
            'auth/popup-closed-by-user': 'ログインがキャンセルされました',
            'auth/network-request-failed': 'ネットワークエラーです'
        };
        return messages[code] || 'エラーが発生しました';
    }

    /**
     * 現在のユーザー情報
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * ゲストかどうか
     */
    isGuestMode() {
        return this.isGuest;
    }

    /**
     * Firebase有効かどうか
     */
    isFirebaseEnabled() {
        return window.firebaseConfig?.FIREBASE_ENABLED || false;
    }
}

// グローバルインスタンス
window.authManager = new AuthManager();
