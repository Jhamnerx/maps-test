import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

export const Icon = ({ name, size, color }) => {
  return <FontAwesome6 name={name} size={size} color={color} style={{ marginRight: 10 }} />;
};
export const IconButton = ({ name, size, color, onPress }) => {
  return (
    <FontAwesome6
      name={name}
      size={size}
      color={color}
      style={{ marginRight: 10 }}
      onPress={onPress}
    />
  );
};
