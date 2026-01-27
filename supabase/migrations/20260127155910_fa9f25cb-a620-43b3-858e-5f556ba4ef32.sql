-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('donor', 'orphanage', 'ngo', 'admin');

-- Create verification_status enum
CREATE TYPE public.verification_status AS ENUM ('pending', 'approved', 'rejected');

-- Create donation_type enum
CREATE TYPE public.donation_type AS ENUM ('clothes', 'food', 'stationery', 'medicine', 'money');

-- Create priority enum
CREATE TYPE public.priority_level AS ENUM ('critical', 'urgent', 'medium', 'low');

-- Create donation_status enum
CREATE TYPE public.donation_status AS ENUM ('pending', 'accepted', 'rejected', 'scheduled', 'completed');

-- Profiles table for all users
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    full_name TEXT,
    mobile_number TEXT NOT NULL,
    email TEXT NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- User roles table (separate for security)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

-- NGO table
CREATE TABLE public.ngos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    ngo_name TEXT NOT NULL,
    registration_number TEXT NOT NULL UNIQUE,
    mobile_number TEXT NOT NULL,
    email TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    certificate_url TEXT,
    verification_status verification_status DEFAULT 'pending' NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Orphanages table (now linked to NGO)
CREATE TABLE public.orphanages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    ngo_id UUID REFERENCES public.ngos(id) ON DELETE SET NULL,
    orphanage_name TEXT NOT NULL,
    contact_number TEXT NOT NULL,
    email TEXT,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    latitude DOUBLE PRECISION DEFAULT 19.0760,
    longitude DOUBLE PRECISION DEFAULT 72.8777,
    children_count INTEGER DEFAULT 0,
    established_year INTEGER,
    certificate_url TEXT,
    image_url TEXT,
    verification_status verification_status DEFAULT 'pending' NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID REFERENCES public.ngos(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Donors table
CREATE TABLE public.donors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    email TEXT NOT NULL,
    city TEXT,
    latitude DOUBLE PRECISION DEFAULT 19.0760,
    longitude DOUBLE PRECISION DEFAULT 72.8777,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Orphanage needs table
CREATE TABLE public.orphanage_needs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    orphanage_id UUID REFERENCES public.orphanages(id) ON DELETE CASCADE NOT NULL,
    type donation_type NOT NULL,
    priority priority_level DEFAULT 'medium' NOT NULL,
    description TEXT,
    quantity INTEGER,
    amount_needed DECIMAL(10, 2),
    is_fulfilled BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Donations table
CREATE TABLE public.donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donor_id UUID REFERENCES public.donors(id) ON DELETE SET NULL,
    orphanage_id UUID REFERENCES public.orphanages(id) ON DELETE SET NULL,
    ngo_id UUID REFERENCES public.ngos(id) ON DELETE SET NULL,
    donation_type donation_type NOT NULL,
    quantity INTEGER,
    amount DECIMAL(10, 2),
    condition TEXT,
    description TEXT,
    purpose TEXT,
    frequency TEXT,
    pickup_address TEXT,
    preferred_pickup_time TEXT,
    scheduled_pickup_time TIMESTAMP WITH TIME ZONE,
    status donation_status DEFAULT 'pending' NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orphanages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orphanage_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own role"
ON public.user_roles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- NGO policies
CREATE POLICY "Anyone can view approved NGOs"
ON public.ngos FOR SELECT
TO authenticated
USING (verification_status = 'approved' OR auth.uid() = user_id);

CREATE POLICY "NGO users can update their own NGO"
ON public.ngos FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own NGO"
ON public.ngos FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Orphanage policies
CREATE POLICY "Anyone can view approved orphanages"
ON public.orphanages FOR SELECT
TO authenticated
USING (verification_status = 'approved' OR auth.uid() = user_id OR 
       EXISTS (SELECT 1 FROM public.ngos WHERE ngos.user_id = auth.uid() AND ngos.id = orphanages.ngo_id));

CREATE POLICY "Orphanage users can update their own orphanage"
ON public.orphanages FOR UPDATE
TO authenticated
USING (auth.uid() = user_id OR 
       EXISTS (SELECT 1 FROM public.ngos WHERE ngos.user_id = auth.uid() AND ngos.id = orphanages.ngo_id));

CREATE POLICY "Users can create orphanages"
ON public.orphanages FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'ngo'));

-- Donor policies
CREATE POLICY "Donors can view their own profile"
ON public.donors FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view donor basic info for donations"
ON public.donors FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Donors can update their own profile"
ON public.donors FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their donor profile"
ON public.donors FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Orphanage needs policies
CREATE POLICY "Anyone can view orphanage needs"
ON public.orphanage_needs FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Orphanages can manage their needs"
ON public.orphanage_needs FOR ALL
TO authenticated
USING (EXISTS (SELECT 1 FROM public.orphanages WHERE orphanages.id = orphanage_id AND orphanages.user_id = auth.uid()) OR
       EXISTS (SELECT 1 FROM public.ngos n JOIN public.orphanages o ON o.ngo_id = n.id WHERE o.id = orphanage_id AND n.user_id = auth.uid()));

-- Donation policies
CREATE POLICY "Donors can view their own donations"
ON public.donations FOR SELECT
TO authenticated
USING (EXISTS (SELECT 1 FROM public.donors WHERE donors.id = donor_id AND donors.user_id = auth.uid()));

CREATE POLICY "Orphanages can view donations for them"
ON public.donations FOR SELECT
TO authenticated
USING (EXISTS (SELECT 1 FROM public.orphanages WHERE orphanages.id = orphanage_id AND orphanages.user_id = auth.uid()));

CREATE POLICY "NGOs can view all donations for their orphanages"
ON public.donations FOR SELECT
TO authenticated
USING (EXISTS (SELECT 1 FROM public.ngos n JOIN public.orphanages o ON o.ngo_id = n.id WHERE o.id = orphanage_id AND n.user_id = auth.uid()) OR
       EXISTS (SELECT 1 FROM public.ngos WHERE ngos.id = ngo_id AND ngos.user_id = auth.uid()));

CREATE POLICY "Donors can create donations"
ON public.donations FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.donors WHERE donors.user_id = auth.uid()));

CREATE POLICY "Authorized users can update donations"
ON public.donations FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.donors WHERE donors.id = donor_id AND donors.user_id = auth.uid()) OR
       EXISTS (SELECT 1 FROM public.orphanages WHERE orphanages.id = orphanage_id AND orphanages.user_id = auth.uid()) OR
       EXISTS (SELECT 1 FROM public.ngos n JOIN public.orphanages o ON o.ngo_id = n.id WHERE o.id = orphanage_id AND n.user_id = auth.uid()));

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_ngos_updated_at BEFORE UPDATE ON public.ngos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_orphanages_updated_at BEFORE UPDATE ON public.orphanages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_donors_updated_at BEFORE UPDATE ON public.donors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_orphanage_needs_updated_at BEFORE UPDATE ON public.orphanage_needs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();