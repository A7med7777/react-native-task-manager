import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

test('test environment renders React Native components', async () => {
  await render(<Text>hello</Text>);
  expect(screen.getByText('hello')).toBeOnTheScreen();
});
