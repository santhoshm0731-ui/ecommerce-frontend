import ProductCard from '../../products/components/ProductCard';

function HomePage() {
  return (
    <div>
      <ProductCard
      name={"Jeans"}
      price={300}
      image={'https://res.cloudinary.com/stdsg30n/image/upload/v1797338423/media/m-Slim_Fit_Jeans-dark1_adpmgp.png'}
      brand={'Puma'}
      />
       <ProductCard
      name={"Shirt"}
      price={200}
      image={'https://res.cloudinary.com/stdsg30n/image/upload/v1797337469/media/m-Linen_Casual_Shirt-navy-blue_kc8kys.png'}
      brand={'US Polo'}
      />
    </div>
  )
}

export default HomePage;