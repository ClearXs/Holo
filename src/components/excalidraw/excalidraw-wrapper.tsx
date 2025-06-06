import { Excalidraw, MainMenu, WelcomeScreen } from '@excalidraw/excalidraw';

import '@excalidraw/excalidraw/index.css';
import { ExcalidrawProps } from '@excalidraw/excalidraw/types';

type Props = ExcalidrawProps;

const ExcalidrawWrapper: React.FC<Props> = (props: Props) => {
  return (
    <Excalidraw {...props}>
      <MainMenu />
      <WelcomeScreen />
    </Excalidraw>
  );
};
export default ExcalidrawWrapper;
