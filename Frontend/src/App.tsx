import { Route, Routes} from "react-router"
import Home from "./pages/Home";
import Login from "./pages/Login"; 
import Dashboard from "./pages/Dashboard"; 
import AppLayout from "./components/layout/AppLayout";
import AuthInitializer from "./features/auth/AuthInitializer";
import ProtectedRoute from "./routes/ProtectedRoute";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import Meetings from "./pages/Meetings";
import Calendar from "./pages/Calendar";
import CreateMeeting from "./pages/CreateMeeting";
import EditMeeting from "./pages/EditMeeting";
import MeetingDetails from "./pages/MeetingDetails";
import MeetingRoom from "./pages/MeetingRoom";
import MeetingSummary from "./pages/MeetingSummary";
import Transcripts from "./pages/Transcript";
import TranscriptDetail from "./pages/TranscriptDetail";
import Search from "./pages/Search";



export default function App(){
  return(
    <>
      <AuthInitializer/>
    
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/reset-password" element={<ResetPassword/>}/>
        <Route path="forgot-password" element={<ForgotPassword/>}/>
        
        

        <Route element={<ProtectedRoute/>}>

          <Route
            path="/dashboard" 
            element={
              <AppLayout title="Dashboard">
                <Dashboard/>
              </AppLayout>
          }/>

          <Route
            path="/search"
            element={
              <AppLayout title="Search & Ask AI">
                <Search/>
              </AppLayout>
            }
          />

          <Route 
            path="/meetings/:meetingId/room" 
            element={<MeetingRoom/>}
          />

          <Route
            path="/profile"
            element={
              <AppLayout title="My Profile">
                <Profile/>
              </AppLayout>
            }
          />

          <Route
            path="/meetings"
            element={
              <AppLayout title="Meetings">
                <Meetings/>
              </AppLayout>
            }
          />

          <Route
            path="/calendar"
            element={
              <AppLayout title="Calendar">
                <Calendar/>
              </AppLayout>   
            }
          />

          <Route
            path="/meetings/create"
            element={
              <AppLayout title="Create Meeting">
                <CreateMeeting/>
              </AppLayout>
            }
          />

          <Route
            path="/meetings/:meetingId/edit"
            element={
              <AppLayout>
                <EditMeeting/>
              </AppLayout>
            }
          />

          <Route
            path="/meetings/:meetingId"
            element={
              <AppLayout>
                <MeetingDetails/>
              </AppLayout>
            }
          />

          <Route
            path="/meetings/:meetingId/summary"
            element={
              <AppLayout title="Meeting Summary">
                <MeetingSummary/>
              </AppLayout>
            }
          />


          <Route
            path="/transcripts"
            element={
              <AppLayout title="Saved Transcripts">
                <Transcripts/>
              </AppLayout>
            }
          />

          <Route
            path="/transcripts/:meetingId"
            element={
              <AppLayout title="Transcript-Details">
                <TranscriptDetail/>
              </AppLayout>
            }
          />

          


        </Route>
      </Routes>
    </>
  );
}
