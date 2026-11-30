import { XIcon } from 'lucide-react';
import Badge from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Confidence } from '../types';

interface ConfidenceFilterSelectorProps {
  value: Confidence[];
  setValue: (newConfidences: Confidence[]) => void;
}

export default function ConfidenceFilterSelector({
  value,
  setValue,
}: ConfidenceFilterSelectorProps) {
  return (
    <span style={{ display: 'inline-block', width: 'fit-content' }}>
      <div
        style={{
          display: 'flex',
          alignContent: 'center',
          justifyContent: 'center',
        }}
      >
        {value.map((confidence, i) => (
          <Badge key={i} className={`${confidence.split(' ').join('-')}`}>
            {confidence}
            <button
              className='hover-icon'
              style={{ display: 'inline' }}
              onClick={(e) => {
                e.stopPropagation();
                setValue(value.filter((val) => val !== confidence));
              }}
            >
              <XIcon size='10px' />
            </button>
          </Badge>
        ))}
        <Select
          value={null}
          onValueChange={(val) =>
            !val
              ? console.log('no value')
              : setValue([...value, val as Confidence])
          }
        >
          <SelectTrigger>
            <SelectValue placeholder='Confidence to match on' />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Confidence).map((confidence, i) => (
              <SelectItem value={confidence} key={confidence}>
                <Badge
                  key={i}
                  className={`${confidence.split(' ').join('-')} selected`}
                >
                  {confidence}
                </Badge>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </span>
  );
}
