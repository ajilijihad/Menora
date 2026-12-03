-- Expand decorative floor-plan element types: flooring + lighting.

alter table public.restaurant_floor_elements
  drop constraint if exists restaurant_floor_elements_type_values;

alter table public.restaurant_floor_elements
  add constraint restaurant_floor_elements_type_values check (
    element_type in (
      'area',
      'wall',
      'plant',
      'divider',
      'entrance',
      'counter',
      'text',
      'floor_wood',
      'floor_tile',
      'floor_carpet',
      'floor_marble',
      'light_pendant',
      'light_wall',
      'light_spot',
      'light_strip'
    )
  );
