using System.ComponentModel.DataAnnotations;

namespace ItactSolutionPractical.Models.Entities
{
    public class OrderDetail : Auditable
    {
        [Key]
        public int OrderDetailId { get; set; }
        public int OrderId { get; set; }
        public virtual Order Order { get; set; }
        public int ItemId { get; set; }
        public virtual Item Item { get; set; }
        public int Quatity { get; set; }
        public decimal Price { get; set; }
        public decimal ItemTotal { get; set; }
    }
}
