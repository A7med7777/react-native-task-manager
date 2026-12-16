import { fireEvent, render, screen } from '@testing-library/react-native';
import { PALETTES } from '../theme/palettes';
import { Header } from './Header';

describe('Header', () => {
  it('shows how many tasks are done out of the total', async () => {
    await render(
      <Header palette={PALETTES.light} doneCount={2} totalCount={5} colorScheme="light" onToggleTheme={jest.fn()} />,
    );
    expect(screen.getByText('2 of 5 done')).toBeOnTheScreen();
  });

  it('has a dark mode switch reflecting the scheme shown, which toggles the theme', async () => {
    const onToggleTheme = jest.fn();
    await render(
      <Header palette={PALETTES.dark} doneCount={0} totalCount={0} colorScheme="dark" onToggleTheme={onToggleTheme} />,
    );
    const toggle = screen.getByRole('switch', { name: 'Dark mode' });
    expect(toggle).toBeChecked();
    await fireEvent.press(toggle);
    expect(onToggleTheme).toHaveBeenCalled();
  });
});
