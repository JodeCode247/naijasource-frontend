
export interface UserAddressCreate {
  address_line: string;
  location: string;
  country: string;
}

export interface CreateUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone_number?: string;
  gender: string;
  image?: string;
  date_of_birth?: string;
  address?: UserAddressCreate;
}

export interface User {
  id: string;

  first_name: string;
  last_name: string;

  email: string;
  phone_number?: string | null;

  gender: string;

  image?: string | null;

  date_of_birth?: string | null;

  address?: UserAddressCreate | null;

  created_at?: string;
  updated_at?: string;
}


export interface UpdateUserPayload {
  first_name?: string;
  last_name?: string;

  phone_number?: string;

  gender?: string;

  image?: string;

  date_of_birth?: string;

  address?: Partial<UserAddressCreate>;
}


export interface LoginUserPayload {
  email: string;
  password: string;
}


export interface LoginResponse {
  message?: string;
  id?:string
}

export interface BusinessRegisterPayload {
  business_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  password: string;
}
