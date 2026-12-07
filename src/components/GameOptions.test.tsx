import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GameOptions from './GameOptions.js';
import { createDefaultSettings } from '../services/storageService.js';

afterEach(() => {
  cleanup();
});

describe('GameOptions dictionary choice', () => {
  it('lists every dictionary and forwards the selected key', () => {
    const onChange = vi.fn();
    render(<GameOptions settings={createDefaultSettings()} onChange={onChange} onBack={() => {}} />);

    expect(screen.getByRole('radio', { name: /Common words/ })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /Full word list/ }));
    expect(onChange).toHaveBeenCalledWith({ dictionary: 'alpha' });
  });
});

describe('GameOptions minimum steps input', () => {
  it('forwards whole numbers of at least 1 and ignores empty or invalid input', () => {
    const onChange = vi.fn();
    render(<GameOptions settings={createDefaultSettings()} onChange={onChange} onBack={() => {}} />);
    const input = screen.getByRole('spinbutton');

    fireEvent.change(input, { target: { value: '' } });
    fireEvent.change(input, { target: { value: '0' } });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '7' } });
    expect(onChange).toHaveBeenCalledWith({ minSteps: 7 });
  });
});
