import './AddButton.scss';
import { PlainButton } from './PlainButton';

export interface IAddButtonProps {
    label: string;
    onClick: () => void;
}

const AddButton = ({ label, onClick }: IAddButtonProps) => (
    <PlainButton className="add-button" aria-label={label} title={label} onClick={onClick} />
);

export default AddButton;
