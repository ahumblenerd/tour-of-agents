import type { Meta, StoryObj } from "@storybook/react-vite";
import { CertificatePage } from "./certificate-page";

const meta: Meta<typeof CertificatePage> = {
  component: CertificatePage,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof CertificatePage>;

export const Default: Story = { args: { name: "Ana Lee" } };
export const AccentedName: Story = { args: { name: "José O'Brien" } };
export const LongName: Story = {
  args: { name: "Maximiliana Alexandra Featherstonehaugh-Wright" },
};
