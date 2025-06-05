import { Excalidraw, MainMenu, WelcomeScreen } from '@excalidraw/excalidraw';

import '@excalidraw/excalidraw/index.css';

const ExcalidrawWrapper: React.FC = () => {
  return (
    <Excalidraw
      onChange={(value) => {
        console.log(value);
      }}
    >
      <MainMenu />
      <WelcomeScreen />
    </Excalidraw>
  );
};
export default ExcalidrawWrapper;
