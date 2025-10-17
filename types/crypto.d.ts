declare module 'react-native-crypto-js' {
  interface WordArray {
    toString(): string;
  }

  interface CryptoJSModule {
    MD5(message: string): WordArray;
    SHA1(message: string): WordArray;
    SHA256(message: string): WordArray;
    AES: any;
    enc: any;
  }

  const CryptoJS: CryptoJSModule;
  export default CryptoJS;
}
