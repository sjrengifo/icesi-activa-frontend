import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch } from './index'
import type { RootState } from './types'

/**
 * Hooks tipados oficiales de Redux Toolkit. Usar SIEMPRE estos en lugar
 * de `useDispatch`/`useSelector` directos para obtener autocompletado
 * sobre `RootState` y para que `dispatch` acepte thunks.
 */
export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector = useSelector.withTypes<RootState>()
