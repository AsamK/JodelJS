import { useDispatch, useSelector } from 'react-redux';

import type { JodelThunkDispatch } from '../interfaces/JodelThunkAction';

import type { IJodelAppStore } from './reducers';

export const useAppDispatch = useDispatch.withTypes<JodelThunkDispatch>();
export const useAppSelector = useSelector.withTypes<IJodelAppStore>();
