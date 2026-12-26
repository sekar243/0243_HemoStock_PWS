module.exports = (sequelize, DataTypes) => {
    const LokasiPenyimpanan = sequelize.define("LokasiPenyimpanan", {
        id_lokasi: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama_lokasi: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        keterangan: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: "lokasi_penyimpanan",
        timestamps: false
    });

    LokasiPenyimpanan.associate = (models) => {
        LokasiPenyimpanan.hasMany(models.KantongDarah, {
            foreignKey: "id_lokasi",
            onDelete: "RESTRICT"
        });
    };

    return LokasiPenyimpanan;
};
