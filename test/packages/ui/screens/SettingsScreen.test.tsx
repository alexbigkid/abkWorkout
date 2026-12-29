import { fireEvent, render, screen } from "@testing-library/react-native";
import { SettingsScreen } from "@abkworkout/ui";

describe("SettingsScreen", () => {
  it("turns sound and vibration off one at a time", async () => {
    const onChange = jest.fn();
    await render(<SettingsScreen settings={{ sound: true, vibration: true }} onChange={onChange} />);

    await fireEvent(screen.getByLabelText("Sound"), "valueChange", false);
    expect(onChange).toHaveBeenLastCalledWith({ sound: false, vibration: true });

    await fireEvent(screen.getByLabelText("Vibration"), "valueChange", false);
    expect(onChange).toHaveBeenLastCalledWith({ sound: true, vibration: false });
  });
});
