import { Route, Routes } from "react-router"
import MainLayout from "./layout/MainLayout"
import DocCreator from "./page/DocCreator"
import DeepFake from "./page/DeepFake"
import SelfieCreator from "./page/SelfieCreator"
import CameraEm from "./page/CameraEm"


function App() {

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<DocCreator />} />
        <Route path="/deepfake" element={<DeepFake />} />
        <Route path="/selfiecreator" element={<SelfieCreator />} />
        <Route path="/cameraem" element={<CameraEm />} />
      </Route>
    </Routes>
  )
}

export default App
