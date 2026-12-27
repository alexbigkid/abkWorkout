// The native WebView is not available in Jest: replace it with a plain View that keeps its props.
jest.mock("react-native-webview", () => {
  const { View } = jest.requireActual("react-native");
  return { WebView: (props: object) => <View testID="video" {...props} /> };
});
