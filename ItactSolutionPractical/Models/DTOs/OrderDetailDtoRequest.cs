namespace ItactSolutionPractical.Models.DTOs
{
    public class OrderRequest
    {
        public  int Id { get; set; }
        public DateTime OrderDate { get; set; }
        public string CustomerName { get; set; }

        public List<OrderDetailDtoRequest> OrderDetails { get; set; } 
    }
    public class OrderDetailDtoRequest
    {
        public int Id { get; set; }
        public int Item { get; set; }
        public int Quantity { get; set; }
        public decimal Rate { get; set; }
        public decimal ItemTotal { get; set; }
    }
}
