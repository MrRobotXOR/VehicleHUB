import HeroSection        from '@/components/home/HeroSection';
import MarketplaceSection  from '@/components/home/MarketplaceSection';
import FeaturedVehicles    from '@/components/home/FeaturedVehicles';
import VehicleCategories   from '@/components/home/VehicleCategories';
import LocationRental      from '@/components/home/LocationRental';
import HowItWorks          from '@/components/home/HowItWorks';
import TrustSection        from '@/components/home/TrustSection';

const HomePage = () => (
  <>
    <HeroSection />
    <MarketplaceSection />
    <FeaturedVehicles />
    <VehicleCategories />
    <LocationRental />
    <HowItWorks />
    <TrustSection />
  </>
);

export default HomePage;
