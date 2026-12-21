export type Level = "total_beginner" | "know_a_little" | "basic_stuff";
export const LEVELS: Level[] = ["total_beginner", "know_a_little", "basic_stuff"];

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  language: string;
  level: Level | null;
  country: string | null;
  city: string | null;
};

export type HomeDetails = {
  property_type: "flat" | "house" | null;
  country: string | null;
  boiler_make: string | null;
  boiler_model: string | null;
  car_make: string | null;
  car_model: string | null;
  car_year: number | null;
};

export const EMPTY_HOME: HomeDetails = {
  property_type: null,
  country: null,
  boiler_make: null,
  boiler_model: null,
  car_make: null,
  car_model: null,
  car_year: null,
};
