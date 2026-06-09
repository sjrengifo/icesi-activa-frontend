import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { Navbar } from '../components/layout/Navbar'
import { ToastContainer } from '../components/ui/ToastContainer'

import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import HomePage from '../pages/home/HomePage'
import UnauthorizedPage from '../pages/UnauthorizedPage'

import ExerciseListPage from '../pages/exercises/ExerciseListPage'
import ExerciseDetailPage from '../pages/exercises/ExerciseDetailPage'
import ExerciseFormPage from '../pages/exercises/ExerciseFormPage'

import RoutineListPage from '../pages/routines/RoutineListPage'
import RoutineDetailPage from '../pages/routines/RoutineDetailPage'
import RoutineFormPage from '../pages/routines/RoutineFormPage'
import RoutineHistoryPage from '../pages/routines/RoutineHistoryPage'
import StartWorkoutPage from '../pages/sessions/StartWorkoutPage'

import EventListPage from '../pages/events/EventListPage'
import EventDetailPage from '../pages/events/EventDetailPage'
import EventFormPage from '../pages/events/EventFormPage'

import ProgressPage from '../pages/progress/ProgressPage'
import SessionListPage from '../pages/sessions/SessionListPage'
import SessionDetailPage from '../pages/sessions/SessionDetailPage'

import MessagesPage from '../pages/messages/MessagesPage'
import NotificationsPage from '../pages/notifications/NotificationsPage'
import ReportsPage from '../pages/reports/ReportsPage'
import RecommendationsPage from '../pages/recommendations/RecommendationsPage'
import SpacesPage from '../pages/spaces/SpacesPage'

import AdminDashboardPage from '../pages/admin/AdminDashboardPage'
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import AdminUserDetailPage from '../pages/admin/AdminUserDetailPage'
import AdminRolesPage from '../pages/admin/AdminRolesPage'
import AdminRoleDetailPage from '../pages/admin/AdminRoleDetailPage'
import AdminPermissionsPage from '../pages/admin/AdminPermissionsPage'
import AdminSpacesPage from '../pages/admin/AdminSpacesPage'
import AdminAssignmentsPage from '../pages/admin/AdminAssignmentsPage'

import TrainerDashboardPage from '../pages/trainer/TrainerDashboardPage'
import TrainerAssignedUsersPage from '../pages/trainer/TrainerAssignedUsersPage'
import TrainerUserDetailPage from '../pages/trainer/TrainerUserDetailPage'
import NewRecommendationPage from '../pages/trainer/NewRecommendationPage'
import TrainerMyRecommendationsPage from '../pages/trainer/TrainerMyRecommendationsPage'

function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <ProtectedRoute />
      </main>
      <ToastContainer />
    </>
  )
}

const ADMIN = ['ROLE_ADMIN']
const TRAINER_OR_ADMIN = ['ROLE_TRAINER', 'ROLE_ADMIN']

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/unauthorized', element: <UnauthorizedPage /> },

  {
    element: <Layout />,
    children: [
      { path: '/', element: <Navigate to="/home" replace /> },
      { element: <ProtectedRoute />, children: [
        { path: '/home', element: <HomePage /> },

        { path: '/exercises', element: <ExerciseListPage /> },
        { path: '/exercises/:id', element: <ExerciseDetailPage /> },
        { element: <ProtectedRoute allowedRoles={TRAINER_OR_ADMIN} />, children: [
          { path: '/exercises/new', element: <ExerciseFormPage /> },
          { path: '/exercises/:id/edit', element: <ExerciseFormPage /> },
        ]},

        { path: '/routines', element: <RoutineListPage /> },
        { path: '/routines/templates', element: <RoutineListPage showTemplates /> },
        { path: '/routines/history', element: <RoutineHistoryPage /> },
        { path: '/routines/new', element: <RoutineFormPage /> },
        { path: '/routines/:id', element: <RoutineDetailPage /> },
        { path: '/routines/:id/edit', element: <RoutineFormPage /> },
        { path: '/routines/:id/session', element: <StartWorkoutPage /> },

        { path: '/events', element: <EventListPage /> },
        { path: '/events/:id', element: <EventDetailPage /> },
        { element: <ProtectedRoute allowedRoles={TRAINER_OR_ADMIN} />, children: [
          { path: '/events/new', element: <EventFormPage /> },
          { path: '/events/:id/edit', element: <EventFormPage /> },
        ]},

        { path: '/progress', element: <ProgressPage /> },
        { path: '/sessions', element: <SessionListPage /> },
        { path: '/sessions/:id', element: <SessionDetailPage /> },

        { path: '/messages', element: <MessagesPage /> },
        { path: '/notifications', element: <NotificationsPage /> },
        { path: '/reports', element: <ReportsPage /> },
        { path: '/recommendations', element: <RecommendationsPage /> },
        { path: '/spaces', element: <SpacesPage /> },

        { element: <ProtectedRoute allowedRoles={TRAINER_OR_ADMIN} />, children: [
          { path: '/trainer', element: <TrainerDashboardPage /> },
          { path: '/trainer/users', element: <TrainerAssignedUsersPage /> },
          { path: '/trainer/users/:id', element: <TrainerUserDetailPage /> },
          { path: '/trainer/recommendations/new', element: <NewRecommendationPage /> },
          { path: '/trainer/recommendations/mine', element: <TrainerMyRecommendationsPage /> },
        ]},

        { element: <ProtectedRoute allowedRoles={ADMIN} />, children: [
          { path: '/admin', element: <AdminDashboardPage /> },
          { path: '/admin/users', element: <AdminUsersPage /> },
          { path: '/admin/users/:id', element: <AdminUserDetailPage /> },
          { path: '/admin/roles', element: <AdminRolesPage /> },
          { path: '/admin/roles/:id', element: <AdminRoleDetailPage /> },
          { path: '/admin/permissions', element: <AdminPermissionsPage /> },
          { path: '/admin/spaces', element: <AdminSpacesPage /> },
          { path: '/admin/assignments', element: <AdminAssignmentsPage /> },
        ]},

        // Catch-all: redirige rutas desconocidas dentro de la app al home
        { path: '*', element: <Navigate to="/home" replace /> },
      ]},
    ],
  },
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
